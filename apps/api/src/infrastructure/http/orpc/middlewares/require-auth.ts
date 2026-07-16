import { ORPCError } from "@orpc/server";
import { Data, Effect } from "effect";
import { base } from "../base";
import { runEffect } from "../../../config/runtime";
import { Supabase } from "../../../config/supabase";

// Internal failure for the auth flow; mapped to an UNAUTHORIZED ORPCError below.
class AuthError extends Data.TaggedError("AuthError")<{ cause?: unknown }> { }

// Verifies a bearer token against Supabase, yielding the authenticated user.
const authenticate = (token: string) =>
    Supabase.pipe(
        Effect.flatMap((supabase) =>
            Effect.tryPromise({
                try: () => supabase.auth.getUser(token),
                catch: (cause) => new AuthError({ cause }),
            }),
        ),
        Effect.flatMap(({ data, error }) =>
            error || !data.user ? Effect.fail(new AuthError({})) : Effect.succeed(data.user),
        ),
    );

export const requireAuth = base.middleware(async ({ context, next }) => {
    if (context.authUser) {
        return next({ context: { ...context, authUser: context.authUser } });
    }

    const token = context.headers.get("authorization")?.replace(/^Bearer /, "");

    if (!token) {
        throw new ORPCError("UNAUTHORIZED", { message: "Missing bearer token" });
    }

    const authUser = await runEffect(
        authenticate(token).pipe(
            Effect.catchTag("AuthError", () =>
                Effect.fail(new ORPCError("UNAUTHORIZED", { message: "Invalid or expired token" })),
            ),
        ),
    );

    return next({ context: { ...context, authUser } });
});
