export type Exam = {
    id: string;
    title: string;
    description: string | null;
    courseId: string;
    createdAt: Date;
    updatedAt: Date;
}