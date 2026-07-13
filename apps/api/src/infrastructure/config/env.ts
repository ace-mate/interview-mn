import { Context, Layer } from "effect";
import { z } from "zod";

// Validate process env once, at startup, so misconfiguration fails fast with a
// clear message instead of surfacing as a confusing runtime error deep in a
// request. The rest of the app imports `env` and gets typed, guaranteed values.
const envSchema = z.object({
    DATABASE_URL: z.string().url(),
    NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
    SUPABASE_SECRET_KEY: z.string().min(1),
    // Comma-separated list of browser origins allowed to call the API (CORS),
    // parsed into a trimmed, non-empty string array for consumers.
    WEB_ORIGIN: z
        .string()
        .min(1)
        .default("http://localhost:3000,http://127.0.0.1:3000")
        .transform((value) =>
            value
                .split(",")
                .map((origin) => origin.trim())
                .filter(Boolean),
        ),
    API_PORT: z.coerce.number().int().positive().default(3001),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
    const issues = parsed.error.issues
        .map((issue) => `  - ${issue.path.join(".") || "(root)"}: ${issue.message}`)
        .join("\n");
    throw new Error(`Invalid API environment configuration:\n${issues}`);
}

export const env = parsed.data;

export type Env = typeof env;
export class EnvConfig extends Context.Tag("EnvConfig")<EnvConfig, Env>() { }

export const EnvLive = Layer.succeed(EnvConfig, env);
