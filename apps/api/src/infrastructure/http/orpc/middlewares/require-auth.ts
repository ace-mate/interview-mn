// Authenticated procedures: verify the Supabase JWT from the Authorization

import { ORPCError } from "@orpc/server";
import { base } from "../base";
import { supabaseAdmin } from "../../../config/supabase";

// header and expose the resolved user on the context.
export const requireAuth = base.middleware(async ({ context, next }) => {
    const token = context.headers.get("authorization")?.replace(/^Bearer /, "");

    if (!token) {
        throw new ORPCError("UNAUTHORIZED", { message: "Missing bearer token" });
    }

    const { data, error } = await supabaseAdmin.auth.getUser(token);

    if (error || !data.user) {
        throw new ORPCError("UNAUTHORIZED", { message: "Invalid or expired token" });
    }

    return next({ context: { ...context, user: data.user } });
});

