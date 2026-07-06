import type { CourseRepository } from "../contracts/course-repository";
import type { Exam } from "../entities/exam";
import { CourseNotFoundError } from "../errors/course-not-found";

export class ListExamsForACourseUseCase {
    constructor(private readonly courses: CourseRepository) { }

    async execute(userId: string, courseId: string): Promise<Exam[]> {
        const isEnrolled = await this.courses.isUserEnrolledInCourse(userId, courseId);

        if (!isEnrolled) {
            throw new CourseNotFoundError(courseId);
        }

        return this.courses.findExamsByCourseId(courseId);
    }
}
