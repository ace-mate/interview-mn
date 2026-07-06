import { ListEnrolledCoursesUseCase } from "@workspace/course-domain";
import { kyselyInstance } from "../../../config/database";
import { KyselyCourseRepository } from "../../../repo/kysely-course-repository";
import { base } from "../base";
import { requireAuth } from "../middlewares/require-auth";
import { examsRouter } from "./exams";

const courseRepository = new KyselyCourseRepository(kyselyInstance);
const listEnrolledCourses = new ListEnrolledCoursesUseCase(courseRepository);

export const coursesRouter = {
    list: base
        .use(requireAuth)
        .handler(({ context }) => listEnrolledCourses.execute(context.user.id)),
    exams: examsRouter,
};
