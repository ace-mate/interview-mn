export type CourseRole = "student" | "educator";

// A course entity.
export interface Course {
  id: string;
  title: string;
  description: string | null;
}

// A course as seen by a user enrolled in it: the course plus the viewer's role.
export interface EnrolledCourse extends Course {
  role: CourseRole;
}
