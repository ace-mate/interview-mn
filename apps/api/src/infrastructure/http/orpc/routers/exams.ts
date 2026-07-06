import { ListExamsForACourseUseCase } from "@workspace/course-domain";
import { kyselyInstance } from "../../../config/database";
import { KyselyCourseRepository } from "../../../repo/kysely-course-repository";
import { base } from "../base";
import z from "zod";
import { requireAuth } from "../middlewares/require-auth";

const examRepository = new KyselyCourseRepository(kyselyInstance);
const listEnrolledExams = new ListExamsForACourseUseCase(examRepository);

export const examsRouter = {
    listByCourseId: base
        .use(requireAuth).input(z.object({
            courseId: z.string().nonempty()
        }))
        .handler(({ input }) => {
            return listEnrolledExams.execute(input.courseId)
        }),
};

