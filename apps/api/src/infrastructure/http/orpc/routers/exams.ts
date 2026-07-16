import { examSchema, listExamsForACourse } from "@workspace/course-domain";
import { base } from "../base";
import { requireAuth } from "../middlewares/require-auth";
import { runEffect } from "../../../config/runtime";
import z from "zod";

export const examsRouter = {
    listByCourseId: base
        .use(requireAuth)
        .route({ method: "GET", path: "/{courseId}/exams" })
        .input(z.object({
            courseId: z.string().nonempty()   // must match {courseId} in the path
        }))
        .output(z.array(examSchema))
        .handler(({ input, context }) =>
            runEffect(listExamsForACourse(context.authUser.id, input.courseId)),
        ),
};
