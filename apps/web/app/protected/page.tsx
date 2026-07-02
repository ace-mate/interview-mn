import { CourseList } from "@/components/course-list";
import { getQueryClient, orpc } from "@/utils/orpc/server";
import { HydrationBoundary, dehydrate } from "@tanstack/react-query";

export default async function ProtectedPage() {
  const queryClient = getQueryClient();
  await queryClient.prefetchQuery(orpc.courses.list.queryOptions());

  return (
    <div className="flex-1 w-full max-w-4xl mx-auto p-6">
      <div className="space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold">Course Overview</h1>
          <p className="text-muted-foreground mt-2">Select a course to view available exams</p>
        </div>

        <HydrationBoundary state={dehydrate(queryClient)}>
          <CourseList />
        </HydrationBoundary>
      </div>
    </div>
  );
}
