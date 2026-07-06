import type { CourseRepository, EnrolledCourse } from "@workspace/course-domain";
import type { KyselyInstance } from "../config/database";
import type { Exam } from "node_modules/@workspace/course-domain/src/entities/exam";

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

    async findEnrolledCourseByIdForUser(userId: string, courseId: string): Promise<EnrolledCourse | null> {
        const row = await this.db
            .selectFrom("course_members")
            .innerJoin("courses", "courses.id", "course_members.course_id")
            .where("course_members.user_id", "=", userId)
            .where("course_members.course_id", "=", courseId)
            .select(enrolledCourseColumns)
            .executeTakeFirst();

        return row ?? null;
    }

    async findExamsByCourseId(courseId: string): Promise<Exam[]> {
        const res = await this.db.
            selectFrom("exams")
            .where("course_id", "=", courseId)
            .select([
                "id",
                "title",
                "description",
                "course_id",
                "created_at",
                "updated_at"
            ])
            .orderBy("exams.created_at")
            .execute();

        return res.map((row) => ({
            id: row.id,
            title: row.title,
            description: row.description,
            createdAt: row.created_at,
            courseId: row.course_id,
            updatedAt: row.updated_at
        }))
    }

    async isUserEnrolledInCourse(userId: string, courseId: string): Promise<boolean> {
        const row = await this.db
            .selectFrom("course_members")
            .where("user_id", "=", userId)
            .where("course_id", "=", courseId)
            .select("id")
            .executeTakeFirst();

        return row !== undefined;
    }
}
