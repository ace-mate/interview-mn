"use client";

import { Button } from "@workspace/ui/components/button";
import { ORPCError } from "@orpc/client";
import Link from "next/link";

export default function CourseError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  // Course doesn't exist or the user isn't enrolled.
  if (error instanceof ORPCError && error.code === "NOT_FOUND") {
    return (
      <div className="flex-1 w-full max-w-4xl mx-auto p-6">
        <div className="text-center space-y-4 py-12">
          <h1 className="text-3xl font-semibold">Course not found</h1>
          <p className="text-muted-foreground">
            This course doesn’t exist.
          </p>
          <Button asChild>
            <Link href="/protected">← Back to Courses</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 w-full max-w-4xl mx-auto p-6">
      <div className="text-center space-y-4 py-12">
        <h1 className="text-2xl font-semibold text-destructive">Something went wrong</h1>
        <p className="text-muted-foreground">Failed to load this course. Please try again.</p>
        <Button onClick={reset}>Try again</Button>
      </div>
    </div>
  );
}
