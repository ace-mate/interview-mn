import { coursesRouter } from "./courses";

export const appRouter = {
    courses: coursesRouter,
};

export type AppRouter = typeof appRouter;
