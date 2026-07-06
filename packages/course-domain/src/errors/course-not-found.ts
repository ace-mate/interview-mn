export class CourseNotFoundError extends Error {
    constructor(courseId: string) {
        super(`Course ${courseId} not found`);
        this.name = "CourseNotFoundError";
    }
}
