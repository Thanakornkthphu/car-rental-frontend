"use client";

import { Button } from "@/core/components/button.component";
import { Container } from "@/core/components/container.component";

interface ErrorPageProps {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}

export default function GlobalError({ error, unstable_retry }: ErrorPageProps) {
  return (
    <Container className="flex flex-1 flex-col items-center justify-center gap-4 py-24 text-center">
      <h1 className="text-2xl font-semibold text-foreground">Something went wrong</h1>
      <p className="max-w-md text-sm text-muted-foreground">{process.env.NODE_ENV === "development" ? error.message : "We couldn’t load this page. Please try again in a moment."}</p>
      <Button testId="error-retry-button" onClick={unstable_retry}>
        Try again
      </Button>
    </Container>
  );
}
