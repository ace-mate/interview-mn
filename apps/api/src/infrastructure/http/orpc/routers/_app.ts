import { coursesRouter } from "./courses";
import { requireAuth } from "../middlewares/require-auth";
import { mapErrors } from "../map-errors";
import { logging } from "../logging";
import { base } from "../base";

export const appRouter = base
    .use(logging)
    .use(mapErrors)
    .use(requireAuth)
    .router({
        courses: coursesRouter,
    });

export type AppRouter = typeof appRouter;
