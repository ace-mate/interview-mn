import type { EnrolledCourse } from "../entities/course";
import { Exam } from "../entities/exam";

// Port: the application depends on this abstraction, never on a concrete
// database. Implemented in the infrastructure layer.
export interface CourseRepository {
    findEnrolledByUser(userId: string): Promise<EnrolledCourse[]>;
    findExamsByCourseId(courseId: string): Promise<Exam[]>
}
