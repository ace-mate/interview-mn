import { Cause, type Effect, Exit, Layer, ManagedRuntime } from "effect";
import { CourseRepositoryLive } from "../repo/kysely-course-repository";
import { DatabaseLive } from "./database";
import { EnvLive } from "./env";
import { SupabaseLive } from "./supabase";

const InfraLive = Layer.mergeAll(
    Layer.provide(CourseRepositoryLive, DatabaseLive),
    SupabaseLive,
);

const AppLayer = Layer.provide(InfraLive, EnvLive);

export const runtime = ManagedRuntime.make(AppLayer);

export type AppServices = ManagedRuntime.ManagedRuntime.Context<typeof runtime>;

export const runEffect = async <A, E>(effect: Effect.Effect<A, E, AppServices>): Promise<A> => {
    const exit = await runtime.runPromiseExit(effect);

    if (Exit.isSuccess(exit)) {
        return exit.value;
    }

    throw Cause.squash(exit.cause);
};
