import { enrolledCourseSchema, getCourseDetails, listEnrolledCourses } from "@workspace/course-domain";
import { base } from "../base";
import { requireAuth } from "../middlewares/require-auth";
import { runEffect } from "../../../config/runtime";
import { examsRouter } from "./exams";
import z from "zod";

export const coursesRouter = base.prefix("/courses").router({
    list: base
        .use(requireAuth)
        .output(z.array(enrolledCourseSchema))
        .handler(({ context }) => runEffect(listEnrolledCourses(context.authUser.id))),
    get: base
        .use(requireAuth)
        .route({ method: "GET", path: "/{courseId}" })
        .input(z.object({ courseId: z.string().nonempty() }))
        .output(enrolledCourseSchema)
        .handler(({ input, context }) =>
            runEffect(getCourseDetails(context.authUser.id, input.courseId)),
        ),
    exams: examsRouter,
});
