"use client";

import { ExamCard } from "./exam-card";
import { useQuery } from "@tanstack/react-query";
import { ORPCError } from "@orpc/client";
import { notFound } from "next/navigation";
import { orpc } from "@/utils/orpc/client";

interface ExamListProps {
  courseId: string;
}

export function ExamList({ courseId }: ExamListProps) {
  const { data: exams, isError, error, isPending } = useQuery(orpc.courses.exams.listByCourseId.queryOptions({
      input: {
          courseId
      }
    }));

    if (isPending) {
    return <div className="text-center text-muted-foreground">Loading exams</div>;
  }

  if (isError) {
    // The course doesn't exist or the user isn't enrolled: render the
    // route's not-found page instead of a generic error.
    if (error instanceof ORPCError && error.code === "NOT_FOUND") {
      notFound();
    }

    return (
      <div className="text-center text-destructive">Failed to load exams. Please try again.</div>
    );
  }

  if (!exams || exams.length === 0) {
    return (
      <div className="text-center text-muted-foreground">No exams available for this course.</div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">Available Exams</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {exams.map((exam) => (
          <ExamCard key={exam.id} exam={exam} courseId={courseId} />
        ))}
      </div>
    </div>
  );
}
