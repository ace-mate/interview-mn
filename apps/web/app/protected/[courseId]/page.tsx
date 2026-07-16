import { CourseHeader } from "@/components/course-header";
import { ExamList } from "@/components/exam-list";
import { HydrateClient, orpc, prefetch } from "@/utils/orpc/server";
import { Button } from "@workspace/ui/components/button";
import Link from "next/link";

interface CoursePageProps {
  params: Promise<{
    courseId: string;
  }>;
}

export default async function CoursePage({ params }: CoursePageProps) {
  const { courseId } = await params;

  prefetch(orpc.courses.get.queryOptions({ input: { courseId } }));
  prefetch(orpc.courses.exams.listByCourseId.queryOptions({ input: { courseId } }));

  return (
    <div className="flex-1 w-full max-w-4xl mx-auto p-6">
      <div className="space-y-8">
        <div className="flex items-center gap-4">
          <Button variant="outline" asChild>
            <Link href="/protected">← Back to Courses</Link>
          </Button>
        </div>

        <HydrateClient>
          <CourseHeader courseId={courseId} />
          <ExamList courseId={courseId} />
        </HydrateClient>
      </div>
    </div>
  );
}
