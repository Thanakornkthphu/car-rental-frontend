"use client";

import { Button } from "@/core/components/button.component";

interface QueryRetryProps {
  isOffline: boolean;
  onRetry: () => void;
  testId: string;
}

export function QueryRetry({ isOffline, onRetry, testId }: QueryRetryProps) {
  return (
    <div role="alert" className="flex flex-col items-start gap-3 text-sm">
      <p className="text-foreground">{isOffline ? "You’re offline. Check your connection to continue." : "We couldn’t load the cars. Please try again."}</p>
      <Button type="button" testId={testId} onClick={onRetry} disabled={isOffline}>Try again</Button>
    </div>
  );
}
