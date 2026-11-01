"use client";

interface ChooseDatesButtonProps {
  className?: string;
  testId: string;
}

export function ChooseDatesButton({ className, testId }: ChooseDatesButtonProps) {
  return (
    <button
      type="button"
      data-testid={testId}
      className={className}
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    >
      Choose dates to find a car
    </button>
  );
}
