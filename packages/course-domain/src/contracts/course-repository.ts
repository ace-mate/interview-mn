import { Context, type Effect } from "effect";
import type { EnrolledCourse } from "../entities/course";
import type { Exam } from "../entities/exam";
import type { DatabaseError } from "../errors/database-error";

export class CourseRepository extends Context.Tag("CourseRepository")<
    CourseRepository,
    {
        findEnrolledByUser(userId: string): Effect.Effect<EnrolledCourse[], DatabaseError>;
        findEnrolledCourseByIdForUser(
            userId: string,
            courseId: string,
        ): Effect.Effect<EnrolledCourse | null, DatabaseError>;
        findExamsByCourseId(courseId: string): Effect.Effect<Exam[], DatabaseError>;
        isUserEnrolledInCourse(
            userId: string,
            courseId: string,
        ): Effect.Effect<boolean, DatabaseError>;
    }
>() { }
