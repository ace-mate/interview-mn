import { ListEnrolledCoursesUseCase } from "@workspace/course-domain";
import { kyselyInstance } from "../../../config/database";
import { KyselyCourseRepository } from "../../../repo/kysely-course-repository";
import { authed } from "../base";

const courseRepository = new KyselyCourseRepository(kyselyInstance);
const listEnrolledCourses = new ListEnrolledCoursesUseCase(courseRepository);

export const coursesRouter = {
  list: authed.handler(({ context }) => listEnrolledCourses.execute(context.user.id)),
};
