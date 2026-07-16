import { z } from "zod";

export const courseRoleSchema = z.enum(["student", "educator"]);
export type CourseRole = z.infer<typeof courseRoleSchema>;

// A course entity.
export const courseSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().nullable(),
});
export type Course = z.infer<typeof courseSchema>;

// A course as seen by a user enrolled in it: the course plus the viewer's role.
export const enrolledCourseSchema = courseSchema.extend({
  role: courseRoleSchema,
});
export type EnrolledCourse = z.infer<typeof enrolledCourseSchema>;
