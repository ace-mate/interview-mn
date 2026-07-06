import { z } from "zod";

export const examSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().nullable(),
  courseId: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export type Exam = z.infer<typeof examSchema>;
