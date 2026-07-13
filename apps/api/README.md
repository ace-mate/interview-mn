# `@workspace/api`

The backend: a **Hono + oRPC** HTTP server running on **Bun** that wires the
[`@workspace/course-domain`](../../packages/course-domain/README.md) domain layer to a Postgres
database (via Kysely) and Supabase auth. Business logic is expressed as **Effect** programs;
dependencies are provided through Effect **Layers** assembled into a single **`ManagedRuntime`**.

> Read the domain package first — it defines the use cases and the `CourseRepository` port this
> app implements and runs.

## Structure

```
src/
├── index.ts                          Bun server entry ({ port, fetch })
└── infrastructure/
    ├── config/
    │   ├── env.ts                    Zod-validated env + EnvConfig service (fail-fast)
    │   ├── database.ts               Kysely handle as a Layer (owns the pg Pool)
    │   ├── database-types.ts         Hand-written Kysely schema types
    │   ├── supabase.ts               Supabase admin client as a Layer
    │   └── runtime.ts                Layer graph → ManagedRuntime + runEffect
    ├── http/
    │   ├── app.ts                    Hono app, CORS, RPCHandler mount at /rpc/*
    │   └── orpc/
    │       ├── base.ts               os.$context<InitialContext>() builder
    │       ├── logging.ts            Observability middleware (input/output/error)
    │       ├── map-errors.ts         Error→ORPCError middleware (registered once)
    │       ├── middlewares/require-auth.ts
    │       └── routers/              _app.ts, courses.ts, exams.ts
    └── repo/
        └── kysely-course-repository.ts   CourseRepository port, implemented over Kysely
```

## Architecture

```
HTTP request
   │
   ▼
Hono (app.ts)  ── CORS, mounts RPCHandler at /rpc/*, context = { headers }
   │
   ▼
oRPC root router (_app.ts)  ── .use(logging).use(mapErrors).use(requireAuth)
   │                              logging:    log input, then output/error (outermost)
   │                              mapErrors:  tagged error → ORPCError
   │                              requireAuth: verify JWT → context.authUser
   ▼
route handler (routers/*.ts)  ── Zod .input / .output validation
   │        runEffect( useCase(authUser.id, input) )
   ▼
use case (Effect)  ── from @workspace/course-domain, requires CourseRepository
   │
   ▼
CourseRepository (Layer)  ── kysely-course-repository.ts, Effect.tryPromise → DatabaseError
   │
   ▼
Kysely / pg  ·  Supabase        (Pool + client owned by Layers in the ManagedRuntime)
```

Everything below the handler is an `Effect`. The handler is the one place that *runs* it
(`runEffect`), and `mapErrors` is the one place that turns failures into HTTP responses.

## Request lifecycle (a `courses.get` call)

1. **Hono** (`app.ts`) applies CORS and hands `/rpc/*` to the oRPC `RPCHandler` with an
   initial context of just `{ headers }`.
2. **`requireAuth`** (`middlewares/require-auth.ts`) pulls the `Bearer` token, verifies it with
   Supabase, and augments the context with `authUser`. Missing/invalid → `ORPCError("UNAUTHORIZED")`.
3. The **handler** validates `input` against its Zod schema, then runs the use case:
   `runEffect(getCourseDetails(context.authUser.id, input.courseId))`.
4. On **success**, the resolved value is validated against the Zod `.output` schema and returned.
5. On **failure**, the raw tagged error propagates out of `runEffect` and **`mapErrors`**
   translates it: `CourseNotFoundError → 404`, `DatabaseError → 500`.

Note: this router is served by `RPCHandler`, which routes by the **procedure key** (`courses.get`),
not by URL. The `.route({ method, path })` calls are OpenAPI metadata for a future
`OpenAPIHandler` — they don't affect routing today.

## Dependency injection: Layers + runtime (`config/runtime.ts`)

Each external dependency is an Effect **service** (`Context.Tag`) provided by a **`Layer`**:

| Service          | Layer                 | Provides                              | File |
|------------------|-----------------------|---------------------------------------|------|
| `EnvConfig`      | `EnvLive`             | validated env object                  | `config/env.ts` |
| `Database`       | `DatabaseLive`        | `Kysely` handle (owns the pg `Pool`)  | `config/database.ts` |
| `Supabase`       | `SupabaseLive`        | Supabase admin client                 | `config/supabase.ts` |
| `CourseRepository` | `CourseRepositoryLive` | the domain port, over Kysely        | `repo/kysely-course-repository.ts` |

They're composed once and turned into a runtime:

```ts
const InfraLive = Layer.mergeAll(
    Layer.provide(CourseRepositoryLive, DatabaseLive), // repo needs Database
    SupabaseLive,
);
const AppLayer = Layer.provide(InfraLive, EnvLive);    // env satisfies Database + Supabase

export const runtime = ManagedRuntime.make(AppLayer);
export type AppServices = ManagedRuntime.ManagedRuntime.Context<typeof runtime>; // CourseRepository | Supabase
```

`Layer.provide(self, that)` feeds `that`'s output into `self`'s requirements. Providing `EnvLive`
once discharges the `EnvConfig` requirement of both `DatabaseLive` and `SupabaseLive`. `Database`
and `EnvConfig` are internal wiring, so `AppServices` only exposes `CourseRepository | Supabase`.

### Resource lifecycle — `Effect.acquireRelease`

`DatabaseLive` owns the connection pool for the runtime's lifetime:

```ts
export const DatabaseLive = Layer.scoped(Database,
    EnvConfig.pipe(Effect.flatMap((env) =>
        Effect.acquireRelease(
            Effect.sync(() => new Kysely({ dialect: new PostgresDialect({ pool: new Pool({ connectionString: env.DATABASE_URL }) }) })),
            (db) => Effect.promise(() => db.destroy()), // guaranteed on scope close
        ),
    )),
);
```

`acquireRelease` guarantees the release (`db.destroy()`) runs when the scope closes — even on
failure/interruption — so the Pool never leaks. `Layer.scoped` ties that scope to the runtime.

## Running effects at the boundary — `runEffect` (the key gotcha)

Handlers execute effects with `runEffect`, **not** `runtime.runPromise`:

```ts
export const runEffect = async <A, E>(effect: Effect.Effect<A, E, AppServices>): Promise<A> => {
    const exit = await runtime.runPromiseExit(effect);
    if (Exit.isSuccess(exit)) return exit.value;
    throw Cause.squash(exit.cause);
};
```

Why not `runPromise`? **`runPromise` rejects with a `FiberFailure` that wraps the error, not the
raw error** — so a downstream `error instanceof CourseNotFoundError` check would be `false` and
every domain error would become a 500. `runPromiseExit` + `Cause.squash` unwraps the cause and
rethrows the **original** tagged error, which `mapErrors` can then match. (Verified: `squash`
returns the raw instance with its `_tag` intact.)

## Error mapping — `mapErrors` (`http/orpc/map-errors.ts`)

A single middleware, registered once on the root router, wraps every handler and translates
thrown errors into `ORPCError`:

```ts
export const mapErrors = base.middleware(async ({ next }) => {
    try {
        return await next();
    } catch (error) {
        if (error instanceof CourseNotFoundError) throw new ORPCError("NOT_FOUND", { message: error.message });
        if (error instanceof DatabaseError)       throw new ORPCError("INTERNAL_SERVER_ERROR");
        if (error instanceof ORPCError)            throw error;              // already an API error — pass through
        console.warn("[mapErrors] unmapped error:", error);                 // unexpected — log it
        throw new ORPCError("INTERNAL_SERVER_ERROR");
    }
});
```

- **`ORPCError` passthrough** matters: an already-formed API error (e.g. `requireAuth`'s
  `UNAUTHORIZED`) must survive untouched rather than being re-wrapped into a 500.
- **Unmapped errors** are logged and returned as a generic 500 instead of leaking internals.

This is why route handlers have **no `try/catch`** — mapping lives here, once. oRPC runs
middleware in registration order (`logging` → `mapErrors` → `requireAuth`), so `mapErrors`
wraps both `requireAuth` and the handler; a raw tagged error from the effect becomes an
`ORPCError`, while `requireAuth`'s already-formed `ORPCError` passes straight through.

## Observability — `logging` (`http/orpc/logging.ts`)

A single middleware, registered as the **outermost** on the root router, logs every procedure
call: its `input`, then either the `output` (success) or the `error` (failure), each with an
ISO timestamp, the elapsed time, and the procedure key (`path`). Because oRPC middleware
receives the input as its second argument and `next()` returns `{ output }`, this needs no
per-handler code.

## Auth — `requireAuth` (`middlewares/require-auth.ts`)

Verifies the `Bearer` token against Supabase inside an Effect (internal `AuthError`, mapped to
`ORPCError("UNAUTHORIZED")`), then sets `context.authUser`. It **short-circuits** if `authUser`
is already present, so applying it at multiple levels doesn't re-verify. Run via `runEffect` (same
`FiberFailure` reasoning as above — the raw `ORPCError` must surface).

## Config / env (`config/env.ts`)

`process.env` is validated **once at import** with Zod (fail-fast with a readable message).
`WEB_ORIGIN` is parsed into a string array (CORS allow-list) and `API_PORT` is coerced with a
default. The parsed object is exposed as the `EnvConfig` service via `EnvLive = Layer.succeed(...)`,
so infra layers depend on it through DI rather than importing a global. Values come from
`../../.env.local` via the `dev` script.

## How to add an endpoint

1. **Domain**: add (or reuse) a use case in `@workspace/course-domain`, and a `CourseRepository`
   method if new data is needed. Export it.
2. **Repo**: implement the new method in `repo/kysely-course-repository.ts`, wrapping the Kysely
   query with the local `query()` helper (`Effect.tryPromise` → `DatabaseError`).
3. **Route**: add a procedure in `routers/courses.ts` (or a new router) with Zod `.input`/`.output`
   and a handler that just runs the effect:
   ```ts
   get: base
       .use(requireAuth)
       .route({ method: "GET", path: "/{courseId}" })   // OpenAPI metadata (optional today)
       .input(z.object({ courseId: z.string().nonempty() }))
       .output(enrolledCourseSchema)
       .handler(({ input, context }) => runEffect(getCourseDetails(context.authUser.id, input.courseId))),
   ```
4. **Wire**: if you made a new router, nest it in `_app.ts`.

You do **not** write error handling in the handler — throw tagged errors from the use case and
`mapErrors` turns them into the right HTTP status.

## Scripts

- `pnpm api-dev` — run on Bun with hot reload (loads `../../.env.local`). From the repo root.
- `pnpm --filter @workspace/api check-types` — `tsc --noEmit`.
- `pnpm --filter @workspace/api test` — `vitest` (no API tests yet; the domain package holds the
  use-case tests).

There is **no build step** — the API runs TypeScript directly on Bun.

## Conventions

- **Effect, pipe-style only — never `Effect.gen`.**
- Domain errors are `Data.TaggedError`; map them to HTTP **once**, in `mapErrors`.
- Zod owns request/response validation and entity types; Effect owns control flow, errors, DI.
- Run effects at the boundary with `runEffect` (never bare `runtime.runPromise`).
