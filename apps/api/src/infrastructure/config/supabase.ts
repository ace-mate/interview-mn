import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { Context, Effect, Layer } from "effect";
import { EnvConfig } from "./env";

export class Supabase extends Context.Tag("Supabase")<Supabase, SupabaseClient>() { }

export const SupabaseLive = Layer.effect(
    Supabase,
    EnvConfig.pipe(
        Effect.map((env) =>
            createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SECRET_KEY, {
                auth: {
                    autoRefreshToken: false,
                    persistSession: false,
                },
            }),
        ),
    ),
);
