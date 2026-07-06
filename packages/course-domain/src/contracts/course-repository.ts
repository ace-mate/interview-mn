import type { EnrolledCourse } from "../entities/course";
import { Exam } from "../entities/exam";

export interface CourseRepository {
    findEnrolledByUser(userId: string): Promise<EnrolledCourse[]>;
    findExamsByCourseId(courseId: string): Promise<Exam[]>
    isUserEnrolledInCourse(userId: string, courseId: string): Promise<boolean>
}
