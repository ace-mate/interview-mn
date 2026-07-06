import { os } from "@orpc/server";

// Context provided by the HTTP handler for every request (see app.ts).
export interface InitialContext {
    headers: Headers;
}

export const base = os.$context<InitialContext>();