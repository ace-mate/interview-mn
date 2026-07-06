import { coursesRouter } from "./courses";
import { requireAuth } from "../middlewares/require-auth";
import { base } from "../base";

export const appRouter = base.use(requireAuth).router({
    courses: coursesRouter,
});

export type AppRouter = typeof appRouter;
