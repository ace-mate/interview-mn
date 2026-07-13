import { CourseNotFoundError, GetCourseDetailsUseCase, ListEnrolledCoursesUseCase, enrolledCourseSchema } from "@workspace/course-domain";
import { ORPCError } from "@orpc/server";
import { kyselyInstance } from "../../../config/database";
import { KyselyCourseRepository } from "../../../repo/kysely-course-repository";
import { base } from "../base";
import { requireAuth } from "../middlewares/require-auth";
import { examsRouter } from "./exams";
import z from "zod";

const courseRepository = new KyselyCourseRepository(kyselyInstance);
const listEnrolledCourses = new ListEnrolledCoursesUseCase(courseRepository);
const getCourseDetails = new GetCourseDetailsUseCase(courseRepository);

export const coursesRouter = base.prefix("/courses").router({
    list: base
        .use(requireAuth)
        .output(z.array(enrolledCourseSchema))
        .handler(({ context }) => listEnrolledCourses.execute(context.authUser.id)),
    get: base
        .use(requireAuth)
        .route({ method: "GET", path: "/{courseId}" })
        .input(z.object({ courseId: z.string().nonempty() }))
        .output(enrolledCourseSchema)
        .handler(async ({ input, context }) => {
            try {
                return await getCourseDetails.execute(context.authUser.id, input.courseId);
            } catch (error) {
                if (error instanceof CourseNotFoundError) {
                    throw new ORPCError("NOT_FOUND", { message: error.message });
                }
                throw error;
            }
        }),
    exams: examsRouter,
});
