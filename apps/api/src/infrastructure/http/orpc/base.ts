import { os } from "@orpc/server";
import type { User } from "@supabase/supabase-js";

// Context provided by the HTTP handler for every request (see app.ts).
// `authUser` is populated by the requireAuth middleware; it is optional here so
// requireAuth can detect when authentication has already run and skip re-doing it.
export interface InitialContext {
    headers: Headers;
    authUser?: User;
}

export const base = os.$context<InitialContext>();
