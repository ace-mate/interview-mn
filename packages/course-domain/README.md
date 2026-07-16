# `@workspace/course-domain`

The **framework-agnostic domain layer** for the course/exam features. It knows nothing about
HTTP, Kysely, Supabase, or oRPC — only about the business rules. Infrastructure (the API app)
depends on this package; this package depends on nothing but `zod` and `effect`.

It is consumed as **raw TypeScript** (no build step) through the barrel `src/index.ts`.

> New to Effect here? The two rules that explain most of the code: business logic is written as
> **`Effect`** values (not `async`/`throw`), and failures live on the Effect **error channel**
> as **tagged errors**. See [Conventions](#conventions).

## Structure

```
src/
├── entities/           Zod schemas + inferred types (Course, EnrolledCourse, Exam)
├── contracts/          Ports the domain needs from the outside world (CourseRepository)
├── errors/             Tagged error types (CourseNotFoundError, DatabaseError)
├── use-cases/          The business operations, as Effect-returning functions
└── index.ts            Public barrel — the only entry point consumers import from
```

## Domain model (`entities/`)

Entities are **Zod schemas** with types inferred from them — Zod is the single source of truth
for shape and validation, reused directly as the API's input/output schemas.

```ts
export const courseSchema = z.object({ id: z.string(), title: z.string(), description: z.string().nullable() });
export type Course = z.infer<typeof courseSchema>;

// A course as seen by an enrolled user: the course plus the viewer's role.
export const enrolledCourseSchema = courseSchema.extend({ role: courseRoleSchema });
export type EnrolledCourse = z.infer<typeof enrolledCourseSchema>;
```

Exports: `courseSchema`, `enrolledCourseSchema`, `courseRoleSchema`, `examSchema` and the types
`Course`, `EnrolledCourse`, `CourseRole`, `Exam`.

## The repository port (`contracts/course-repository.ts`)

The domain declares what persistence it needs as an **Effect service** (`Context.Tag`). The real
implementation is a `Layer` supplied by the API app — the domain never sees Kysely.

```ts
export class CourseRepository extends Context.Tag("CourseRepository")<
    CourseRepository,
    {
        findEnrolledByUser(userId: string): Effect.Effect<EnrolledCourse[], DatabaseError>;
        findEnrolledCourseByIdForUser(userId: string, courseId: string): Effect.Effect<EnrolledCourse | null, DatabaseError>;
        findExamsByCourseId(courseId: string): Effect.Effect<Exam[], DatabaseError>;
        isUserEnrolledInCourse(userId: string, courseId: string): Effect.Effect<boolean, DatabaseError>;
    }
>() {}
```

Two conventions worth noting:
- Every method returns an `Effect` whose only failure is `DatabaseError` (IO can fail).
- **Absence is a value, not an error**: "not found" is `null`, "not enrolled" is `false`. The
  use cases decide whether that should become a domain error.

## Errors (`errors/`)

Domain errors are **`Data.TaggedError`** classes — plain values carrying a `_tag`, sitting on the
Effect error channel. This gives exhaustive, type-checked handling (`Effect.catchTags`) and a
discriminant (`_tag`) instead of relying on `instanceof` alone.

```ts
export class CourseNotFoundError extends Data.TaggedError("CourseNotFoundError")<{ courseId: string }> {
    get message(): string { return `Course ${this.courseId} not found`; }
}

export class DatabaseError extends Data.TaggedError("DatabaseError")<{ cause: unknown }> {}
```

`CourseNotFoundError` doubles as an **authorization guard** — we don't distinguish "doesn't exist"
from "you're not enrolled", to avoid leaking course existence.

## Use cases (`use-cases/`)

Each use case is a **function returning an `Effect`** that *requires* the `CourseRepository` tag.
The repository is reached through `Effect.serviceFunctions(CourseRepository)`, so the use case
reads like a plain call while the dependency stays tracked in the Effect's `R` (requirements)
channel. Everything is **pipe/combinator style — no `Effect.gen`** (see [Conventions](#conventions)).

`listEnrolledCourses` — a straight pass-through:
```ts
export const listEnrolledCourses = (userId: string) =>
    Effect.serviceFunctions(CourseRepository).findEnrolledByUser(userId);
```

`getCourseDetails` — note `filterOrFail` used as a **type guard**: it both fails with
`CourseNotFoundError` *and* refines `EnrolledCourse | null` → `EnrolledCourse`:
```ts
export const getCourseDetails = (userId: string, courseId: string) =>
    Effect.serviceFunctions(CourseRepository).findEnrolledCourseByIdForUser(userId, courseId).pipe(
        Effect.filterOrFail(
            (course): course is EnrolledCourse => course !== null,
            () => new CourseNotFoundError({ courseId }),
        ),
    );
```

`listExamsForACourse` — an `ensureEnrolled` guard (`Effect.asVoid` discards the boolean), then fetch:
```ts
const ensureEnrolled = (userId: string, courseId: string) =>
    Effect.serviceFunctions(CourseRepository).isUserEnrolledInCourse(userId, courseId).pipe(
        Effect.filterOrFail((enrolled) => enrolled, () => new CourseNotFoundError({ courseId })),
        Effect.asVoid,
    );

export const listExamsForACourse = (userId: string, courseId: string) =>
    ensureEnrolled(userId, courseId).pipe(
        Effect.flatMap(() => Effect.serviceFunctions(CourseRepository).findExamsByCourseId(courseId)),
    );
```

The resulting type carries both channels, e.g. `getCourseDetails` is
`Effect<EnrolledCourse, CourseNotFoundError | DatabaseError, CourseRepository>` — the caller
knows exactly what can fail and what must be provided.

### How to add a use case

1. If new data access is needed, add a method to `CourseRepository` (returns
   `Effect.Effect<T, DatabaseError>`).
2. Write the function in `use-cases/<name>.ts` using `Effect.serviceFunctions(CourseRepository)`
   and pipe combinators; fail with a tagged error for domain rule violations.
3. Export it from `src/index.ts`.
4. Add a test (below).

The API app then implements any new repository method and calls the use case from a handler —
see `apps/api/README.md`.

## Testing

`vitest` + `@effect/vitest`. Because a use case only depends on the `CourseRepository` tag, tests
provide an **in-memory implementation** via `Layer.succeed` — no database. Success is asserted
directly; failures are inspected with `Effect.flip` (which swaps the error channel to success).

```ts
const testRepo = (overrides = {}) =>
    Layer.succeed(CourseRepository, CourseRepository.of({
        findEnrolledByUser: () => Effect.succeed([course]),
        findEnrolledCourseByIdForUser: () => Effect.succeed(course),
        // ...
        ...overrides,
    }));

it.effect("fails with CourseNotFoundError when the course is missing", () =>
    getCourseDetails("u1", "missing").pipe(
        Effect.flip,
        Effect.map((error) => expect(error._tag).toBe("CourseNotFoundError")),
        Effect.provide(testRepo({ findEnrolledCourseByIdForUser: () => Effect.succeed(null) })),
    ),
);
```

Run: `pnpm --filter @workspace/course-domain test` (or `check-types` for `tsc --noEmit`).

## Conventions

- **Effect, pipe-style only — never `Effect.gen`/generators.** Use `.pipe(...)`,
  `Effect.flatMap`, `Effect.map`, `Effect.filterOrFail`, etc.
- **Errors are `Data.TaggedError`** on the typed error channel; absence (`null`/`false`) is a
  value, and use cases turn it into an error where a business rule requires.
- **Zod owns validation and entity types; Effect owns control flow, errors, and dependencies.**
