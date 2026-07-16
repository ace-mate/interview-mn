import { describe, it } from "@effect/vitest";
import { Effect, Layer } from "effect";
import { expect } from "vitest";
import { CourseRepository } from "../contracts/course-repository";
import type { EnrolledCourse } from "../entities/course";
import type { Exam } from "../entities/exam";
import { CourseNotFoundError } from "../errors/course-not-found";
import { getCourseDetails } from "./get-course-details";
import { listEnrolledCourses } from "./list-courses";
import { listExamsForACourse } from "./list-exams-for-a-course";

const course: EnrolledCourse = { id: "c1", title: "Math", description: null, role: "student" };
const exam: Exam = {
    id: "e1",
    title: "Midterm",
    description: null,
    courseId: "c1",
    createdAt: new Date(),
    updatedAt: new Date(),
};

// An in-memory CourseRepository, with per-test overrides. Because the use cases
// only depend on the tag, no database is needed.
const testRepo = (overrides: Partial<CourseRepository["Type"]> = {}) =>
    Layer.succeed(
        CourseRepository,
        CourseRepository.of({
            findEnrolledByUser: () => Effect.succeed([course]),
            findEnrolledCourseByIdForUser: () => Effect.succeed(course),
            findExamsByCourseId: () => Effect.succeed([exam]),
            isUserEnrolledInCourse: () => Effect.succeed(true),
            ...overrides,
        }),
    );

describe("listEnrolledCourses", () => {
    it.effect("returns the user's enrolled courses", () =>
        listEnrolledCourses("u1").pipe(
            Effect.map((result) => expect(result).toEqual([course])),
            Effect.provide(testRepo()),
        ),
    );
});

describe("getCourseDetails", () => {
    it.effect("returns the course when enrolled", () =>
        getCourseDetails("u1", "c1").pipe(
            Effect.map((result) => expect(result).toEqual(course)),
            Effect.provide(testRepo()),
        ),
    );

    it.effect("fails with CourseNotFoundError when the course is missing", () =>
        getCourseDetails("u1", "missing").pipe(
            Effect.flip,
            Effect.map((error) => {
                expect(error).toBeInstanceOf(CourseNotFoundError);
                if (error._tag === "CourseNotFoundError") {
                    expect(error.courseId).toBe("missing");
                }
            }),
            Effect.provide(testRepo({ findEnrolledCourseByIdForUser: () => Effect.succeed(null) })),
        ),
    );
});

describe("listExamsForACourse", () => {
    it.effect("returns exams when the user is enrolled", () =>
        listExamsForACourse("u1", "c1").pipe(
            Effect.map((result) => expect(result).toEqual([exam])),
            Effect.provide(testRepo()),
        ),
    );

    it.effect("fails with CourseNotFoundError when the user is not enrolled", () =>
        listExamsForACourse("u1", "c1").pipe(
            Effect.flip,
            Effect.map((error) => expect(error).toBeInstanceOf(CourseNotFoundError)),
            Effect.provide(testRepo({ isUserEnrolledInCourse: () => Effect.succeed(false) })),
        ),
    );
});
