import { Effect } from "effect";
import { CourseNotFoundError } from "../errors/course-not-found";
import { CourseRepository } from "../contracts/course-repository";


const ensureEnrolled = (userId: string, courseId: string) =>
    Effect.serviceFunctions(CourseRepository)
        .isUserEnrolledInCourse(userId, courseId).pipe(
            Effect.filterOrFail(
                (enrolled) => enrolled,
                () => new CourseNotFoundError({ courseId }),
            ),
            Effect.asVoid,
        );

export const listExamsForACourse = (userId: string, courseId: string) =>
    ensureEnrolled(userId, courseId)
        .pipe(
            Effect.flatMap(() =>
                Effect
                    .serviceFunctions(CourseRepository)
                    .findExamsByCourseId(courseId)),
        );
