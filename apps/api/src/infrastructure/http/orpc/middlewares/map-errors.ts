import { ORPCError } from "@orpc/server";
import { CourseNotFoundError, DatabaseError } from "@workspace/course-domain";
import { base } from "../base";

export const mapErrors = base.middleware(async ({ next }) => {
    try {
        return await next();
    } catch (error) {
        if (error instanceof CourseNotFoundError) {
            throw new ORPCError("NOT_FOUND", { message: error.message });
        }

        if (error instanceof DatabaseError) {
            throw new ORPCError("INTERNAL_SERVER_ERROR");
        }

        if (error instanceof ORPCError) {
            throw error;
        }
        console.warn("[mapErrors] unmapped error:", error);
        throw new ORPCError("INTERNAL_SERVER_ERROR");
    }
});
