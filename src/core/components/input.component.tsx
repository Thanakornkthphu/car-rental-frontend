import { cn } from "@/core/utils/cn.util";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  ref?: React.Ref<HTMLInputElement>;
  label: string;
  labelAs?: "label" | "span";
  error?: string;
  testId: string;
}

export function Input({ label, labelAs = "label", error, testId, id, className, ...rest }: InputProps) {
  const inputId = id ?? testId;
  const LabelTag = labelAs;
  return (
    <div className="flex flex-col gap-1.5">
      <LabelTag id={`${inputId}-label`} htmlFor={labelAs === "label" ? inputId : undefined} className="text-sm font-medium text-foreground">
        {label}
      </LabelTag>
      <input
        id={inputId}
        data-testid={testId}
        className={cn(
          "h-10 rounded-button-full border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-brand dark:bg-surface",
          error && "border-red-500",
          className
        )}
        aria-invalid={Boolean(error)}
        aria-labelledby={labelAs === "span" ? `${inputId}-label` : undefined}
        {...rest}
      />
      {error && (
        <p className="text-xs text-red-500" data-testid={`${testId}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}
