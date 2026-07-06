import { coursesRouter } from "./courses";
import { examsRouter } from "./exams";

export const appRouter = {
    courses: coursesRouter,
    exams: examsRouter
};

export type AppRouter = typeof appRouter;
