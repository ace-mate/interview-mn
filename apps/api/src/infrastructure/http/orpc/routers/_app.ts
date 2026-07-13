import { base } from "../base";
import { logging } from "../middlewares/logging";
import { mapErrors } from "../middlewares/map-errors";
import { requireAuth } from "../middlewares/require-auth";
import { coursesRouter } from "./courses";

export const appRouter = base
    .use(logging)
    .use(mapErrors)
    .use(requireAuth)
    .router({
        courses: coursesRouter,
    });

export type AppRouter = typeof appRouter;
