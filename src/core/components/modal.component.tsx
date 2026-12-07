"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { setupDialogLightDismiss } from "@/core/utils/dialog.util";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  testId: string;
}

export function Modal({ open, onClose, title, children, testId }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog) return setupDialogLightDismiss(dialog);
  }, []);

  return (
    <dialog
      ref={dialogRef}
      id={testId}
      data-testid={testId}
      aria-labelledby={`${testId}-title`}
      closedby="any"
      onClose={() => { if (open) onClose(); }}
      className="m-auto w-full max-w-md overscroll-contain rounded-card border border-border bg-background p-0 text-foreground backdrop:overflow-hidden backdrop:overscroll-contain backdrop:bg-black/50"
    >
      <div className="flex items-center justify-between border-b border-border p-4">
        <h2 id={`${testId}-title`} className="text-base font-semibold">{title}</h2>
        <button
          type="button"
          data-testid={`${testId}-close-button`}
          onClick={onClose}
          aria-label="Close dialog"
          className="rounded-button p-1 text-muted-foreground hover:bg-surface"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
      <div className="p-4">{children}</div>
    </dialog>
  );
}
