import type { CourseRepository } from "../contracts/course-repository";
import { Exam } from "../entities/exam";

export class ListExamsForACourseUseCase {
    constructor(private readonly courses: CourseRepository) { }

    execute(courseId: string): Promise<Exam[]> {
        return this.courses.findExamsByCourseId(courseId);
    }
}
