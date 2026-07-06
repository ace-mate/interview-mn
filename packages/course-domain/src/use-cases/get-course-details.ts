import type { CourseRepository } from "../contracts/course-repository";
import type { EnrolledCourse } from "../entities/course";
import { CourseNotFoundError } from "../errors/course-not-found";

export class GetCourseDetailsUseCase {
    constructor(private readonly courses: CourseRepository) { }

    async execute(userId: string, courseId: string): Promise<EnrolledCourse> {
        const course = await this.courses.findEnrolledCourseByIdForUser(userId, courseId);

        if (!course) {
            throw new CourseNotFoundError(courseId);
        }

        return course;
    }
}
