import { coursesRouter } from "./courses";
import { requireAuth } from "../middlewares/require-auth";
import { mapErrors } from "../map-errors";
import { base } from "../base";

export const appRouter = base
    .use(requireAuth)
    .use(mapErrors)
    .router({
        courses: coursesRouter,
    });

export type AppRouter = typeof appRouter;
