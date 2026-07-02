import type { CourseRepository, EnrolledCourse } from "@workspace/course-domain";
import type { KyselyInstance } from "../config/database";

// Columns that make up an `EnrolledCourse`, shared by the queries below.
const enrolledCourseColumns = [
    "courses.id",
    "courses.title",
    "courses.description",
    "course_members.role as role",
] as const;

export class KyselyCourseRepository implements CourseRepository {
    constructor(private readonly db: KyselyInstance) { }

    findEnrolledByUser(userId: string): Promise<EnrolledCourse[]> {
        return this.db
            .selectFrom("course_members")
            .innerJoin("courses", "courses.id", "course_members.course_id")
            .where("course_members.user_id", "=", userId)
            .select(enrolledCourseColumns)
            .orderBy("courses.created_at")
            .execute();
    }
}
