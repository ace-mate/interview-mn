"use client";

import { useQuery } from "@tanstack/react-query";
import { ORPCError } from "@orpc/client";
import { notFound } from "next/navigation";
import { orpc } from "@/utils/orpc/client";

interface CourseHeaderProps {
  courseId: string;
}

export function CourseHeader({ courseId }: CourseHeaderProps) {
  const { data: course, isError, error, isPending } = useQuery(
    orpc.courses.get.queryOptions({
      input: { courseId },
    })
  );

  if (isPending) {
    return <div className="text-center text-muted-foreground">Loading course…</div>;
  }

  if (isError) {
    // The course doesn't exist or the user isn't enrolled: render the
    // route's not-found page instead of a generic error.
    if (error instanceof ORPCError && error.code === "NOT_FOUND") {
      notFound();
    }

    return (
      <div className="text-center text-destructive">Failed to load course. Please try again.</div>
    );
  }

  return (
    <div className="text-center">
      <h1 className="text-3xl font-bold">{course.title}</h1>
      <p className="text-muted-foreground mt-2">{course.description}</p>
    </div>
  );
}
