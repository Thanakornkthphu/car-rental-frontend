"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/core/utils/cn.util";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  ref?: React.Ref<HTMLInputElement>;
  label: string;
  labelAs?: "label" | "span";
  hideLabel?: boolean;
  error?: string;
  testId: string;
}

export function Input({ label, labelAs = "label", hideLabel = false, error, testId, id, className, type, ...rest }: InputProps) {
  const [showPassword, setShowPassword] = useState(false);
  const inputId = id ?? testId;
  const isPassword = type === "password";
  const LabelTag = labelAs;
  return (
    <div className="flex flex-col gap-1.5">
      <LabelTag id={`${inputId}-label`} htmlFor={labelAs === "label" ? inputId : undefined} className={cn("text-sm font-medium text-foreground", hideLabel && "sr-only")}>
        {label}
      </LabelTag>
      <div className="relative">
        <input
          id={inputId}
          data-testid={testId}
          type={isPassword && showPassword ? "text" : type}
          className={cn(
            "h-10 w-full rounded-button-full border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-brand dark:bg-surface",
            error && "border-red-500",
            isPassword && "pr-12",
            className
          )}
          aria-invalid={Boolean(error)}
          aria-labelledby={labelAs === "span" ? `${inputId}-label` : undefined}
          {...rest}
        />
        {isPassword && (
          <button
            type="button"
            data-testid={`${testId}-visibility-toggle`}
            aria-label={`${showPassword ? "Hide" : "Show"} ${label}`}
            aria-pressed={showPassword}
            aria-controls={inputId}
            disabled={rest.disabled}
            onClick={() => setShowPassword((shown) => !shown)}
            className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-button-full text-muted-foreground outline-none hover:text-foreground focus-visible:[&_svg]:stroke-[3] disabled:opacity-50"
          >
            {showPassword ? <Eye className="size-4" aria-hidden="true" /> : <EyeOff className="size-4" aria-hidden="true" />}
          </button>
        )}
      </div>
      {error && (
        <p className="text-xs text-red-500" data-testid={`${testId}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}
