import { CourseRepository, DatabaseError, type EnrolledCourse, type Exam } from "@workspace/course-domain";
import { Effect, Layer } from "effect";
import { Database, type KyselyInstance } from "../config/database";

// Columns that make up an `EnrolledCourse`, shared by the queries below.
const enrolledCourseColumns = [
    "courses.id",
    "courses.title",
    "courses.description",
    "course_members.role as role",
] as const;


const query = <A>(run: () => Promise<A>) =>
    Effect.tryPromise({ try: run, catch: (cause) => new DatabaseError({ cause }) });

const make = (db: KyselyInstance): CourseRepository["Type"] => ({
    findEnrolledByUser: (userId: string): Effect.Effect<EnrolledCourse[], DatabaseError> =>
        query(() =>
            db
                .selectFrom("course_members")
                .innerJoin("courses", "courses.id", "course_members.course_id")
                .where("course_members.user_id", "=", userId)
                .select(enrolledCourseColumns)
                .orderBy("courses.created_at")
                .execute(),
        ),

    findEnrolledCourseByIdForUser: (
        userId: string,
        courseId: string,
    ): Effect.Effect<EnrolledCourse | null, DatabaseError> =>
        query(() =>
            db
                .selectFrom("course_members")
                .innerJoin("courses", "courses.id", "course_members.course_id")
                .where("course_members.user_id", "=", userId)
                .where("course_members.course_id", "=", courseId)
                .select(enrolledCourseColumns)
                .executeTakeFirst(),
        ).pipe(Effect.map((row) => row ?? null)),

    findExamsByCourseId: (courseId: string): Effect.Effect<Exam[], DatabaseError> =>
        query(() =>
            db
                .selectFrom("exams")
                .where("course_id", "=", courseId)
                .select(["id", "title", "description", "course_id", "created_at", "updated_at"])
                .orderBy("exams.created_at")
                .execute(),
        ).pipe(
            Effect.map((rows) =>
                rows.map((row) => ({
                    id: row.id,
                    title: row.title,
                    description: row.description,
                    courseId: row.course_id,
                    createdAt: row.created_at,
                    updatedAt: row.updated_at,
                })),
            ),
        ),

    isUserEnrolledInCourse: (userId: string, courseId: string): Effect.Effect<boolean, DatabaseError> =>
        query(() =>
            db
                .selectFrom("course_members")
                .where("user_id", "=", userId)
                .where("course_id", "=", courseId)
                .select("id")
                .executeTakeFirst(),
        ).pipe(Effect.map((row) => row !== undefined)),
});

export const CourseRepositoryLive = Layer.effect(
    CourseRepository,
    Database.pipe(Effect.map(make)),
);
