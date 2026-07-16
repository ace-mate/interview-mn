import { Effect } from "effect";
import type { EnrolledCourse } from "../entities/course";
import { CourseNotFoundError } from "../errors/course-not-found";
import { CourseRepository } from "../contracts/course-repository";

export const getCourseDetails = (userId: string, courseId: string) =>
    Effect.serviceFunctions(CourseRepository).findEnrolledCourseByIdForUser(userId, courseId).pipe(
        Effect.filterOrFail(
            (course): course is EnrolledCourse => course !== null,
            () => new CourseNotFoundError({ courseId }),
        ),
    );
