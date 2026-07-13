import { Data } from "effect";

export class CourseNotFoundError extends Data.TaggedError("CourseNotFoundError")<{
    courseId: string;
}> {
    get message(): string {
        return `Course ${this.courseId} not found`;
    }
}
