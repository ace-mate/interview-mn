"use client";

import { Button } from "@workspace/ui/components/button";

export default function ProtectedError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex-1 w-full max-w-4xl mx-auto p-6">
      <div className="text-center space-y-4 py-12">
        <h1 className="text-2xl font-semibold text-destructive">Something went wrong</h1>
        <p className="text-muted-foreground">Failed to load your courses. Please try again.</p>
        <Button onClick={reset}>Try again</Button>
      </div>
    </div>
  );
}
