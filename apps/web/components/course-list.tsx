"use client";

import { orpc } from "@/utils/orpc/client";
import { useSuspenseQuery } from "@tanstack/react-query";
import { CourseCard } from "./course-card";

export function CourseList() {
  const { data: courses } = useSuspenseQuery(orpc.courses.list.queryOptions());

  if (courses.length === 0) {
    return (
      <div className="text-center text-muted-foreground">You are not enrolled in any courses.</div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {courses.map((course) => (
        <CourseCard key={course.id} course={course} />
      ))}
    </div>
  );
}
