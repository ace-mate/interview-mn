import { CourseNotFoundError, ListExamsForACourseUseCase, examSchema } from "@workspace/course-domain";
import { ORPCError } from "@orpc/server";
import { kyselyInstance } from "../../../config/database";
import { KyselyCourseRepository } from "../../../repo/kysely-course-repository";
import { base } from "../base";
import z from "zod";
import { requireAuth } from "../middlewares/require-auth";

const examRepository = new KyselyCourseRepository(kyselyInstance);
const listEnrolledExams = new ListExamsForACourseUseCase(examRepository);

export const examsRouter = {
    listByCourseId: base
        .use(requireAuth)
        .route({ method: "GET", path: "/courses/{courseId}/exams" })
        .input(z.object({
            courseId: z.string().nonempty()   // must match {courseId} in the path
        }))
        .output(z.array(examSchema))
        .handler(async ({ input, context }) => {
            try {
                return await listEnrolledExams.execute(context.authUser.id, input.courseId);
            } catch (error) {
                if (error instanceof CourseNotFoundError) {
                    throw new ORPCError("NOT_FOUND", { message: error.message });
                }
                throw error;
            }
        }),
};

