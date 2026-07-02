import type { CourseRepository } from "../contracts/course-repository";
import type { EnrolledCourse } from "../entities/course";

export class ListEnrolledCoursesUseCase {
  constructor(private readonly courses: CourseRepository) {}

  execute(userId: string): Promise<EnrolledCourse[]> {
    return this.courses.findEnrolledByUser(userId);
  }
}
