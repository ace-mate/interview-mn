import { os, ORPCError } from "@orpc/server";
import { supabaseAdmin } from "../../config/supabase";

// Context provided by the HTTP handler for every request (see app.ts).
export interface InitialContext {
  headers: Headers;
}

export const base = os.$context<InitialContext>();

// Authenticated procedures: verify the Supabase JWT from the Authorization
// header and expose the resolved user on the context.
export const authed = base.use(async ({ context, next }) => {
  const token = context.headers.get("authorization")?.replace(/^Bearer /, "");

  if (!token) {
    throw new ORPCError("UNAUTHORIZED", { message: "Missing bearer token" });
  }

  const { data, error } = await supabaseAdmin.auth.getUser(token);

  if (error || !data.user) {
    throw new ORPCError("UNAUTHORIZED", { message: "Invalid or expired token" });
  }

  return next({ context: { user: data.user } });
});
