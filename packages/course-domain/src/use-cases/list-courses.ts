import { Effect } from "effect";
import { CourseRepository } from "../contracts/course-repository";

export const listEnrolledCourses = (userId: string) =>
    Effect.serviceFunctions(CourseRepository).findEnrolledByUser(userId);
