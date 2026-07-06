import { ORPCError } from "@orpc/server";
import { base } from "../base";
import { supabaseAdmin } from "../../../config/supabase";

export const requireAuth = base.middleware(async ({ context, next }) => {
    if (context.authUser) {
        return next({ context: { ...context, authUser: context.authUser } });
    }

    const token = context.headers.get("authorization")?.replace(/^Bearer /, "");

    if (!token) {
        throw new ORPCError("UNAUTHORIZED", { message: "Missing bearer token" });
    }

    const { data, error } = await supabaseAdmin.auth.getUser(token);

    if (error || !data.user) {
        throw new ORPCError("UNAUTHORIZED", { message: "Invalid or expired token" });
    }

    return next({ context: { ...context, authUser: data.user } });
});
