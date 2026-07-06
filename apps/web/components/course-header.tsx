"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { orpc } from "@/utils/orpc/client";

interface CourseHeaderProps {
  courseId: string;
}

export function CourseHeader({ courseId }: CourseHeaderProps) {
  const { data: course } = useSuspenseQuery(
    orpc.courses.get.queryOptions({ input: { courseId } })
  );

  return (
    <div className="text-center">
      <h1 className="text-3xl font-bold">{course.title}</h1>
      <p className="text-muted-foreground mt-2">{course.description}</p>
    </div>
  );
}
