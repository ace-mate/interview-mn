import { Context, Effect, Layer } from "effect";
import { Kysely, PostgresDialect } from "kysely";
import { Pool } from "pg";
import type { Database as DatabaseSchema } from "./database-types";
import { EnvConfig } from "./env";

export type KyselyInstance = Kysely<DatabaseSchema>;

export class Database extends Context.Tag("Database")<Database, KyselyInstance>() { }

export const DatabaseLive = Layer.scoped(
    Database,
    EnvConfig.pipe(
        Effect.flatMap((env) =>
            Effect.acquireRelease(
                Effect.sync(
                    () =>
                        new Kysely<DatabaseSchema>({
                            dialect: new PostgresDialect({
                                pool: new Pool({ connectionString: env.DATABASE_URL }),
                            }),
                        }),
                ),
                (db) => Effect.promise(() => db.destroy()),
            ),
        ),
    ),
);
