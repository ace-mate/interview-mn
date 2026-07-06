import { Button } from "@workspace/ui/components/button";
import Link from "next/link";

export default function CourseNotFound() {
  return (
    <div className="flex-1 w-full max-w-4xl mx-auto p-6">
      <div className="text-center space-y-4 py-12">
        <h1 className="text-3xl font-semibold">Course not found</h1>
        <p className="text-muted-foreground">
          This course doesn’t exist, or you don’t have access to it.
        </p>
        <Button asChild>
          <Link href="/protected">← Back to Courses</Link>
        </Button>
      </div>
    </div>
  );
}
