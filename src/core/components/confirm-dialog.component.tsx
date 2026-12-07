"use client";

import { Modal } from "@/core/components/modal.component";
import { Button } from "@/core/components/button.component";

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  loading?: boolean;
  testId: string;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  destructive = false,
  loading = false,
  testId,
}: ConfirmDialogProps) {
  return (
    <Modal open={open} onClose={onClose} title={title} testId={testId}>
      <p className="text-sm text-muted-foreground">{message}</p>
      <div className="mt-6 flex justify-end gap-2">
        <Button testId={`${testId}-cancel-button`} type="button" variant="outline" onClick={onClose} disabled={loading} autoFocus>
          {cancelLabel}
        </Button>
        <Button
          testId={`${testId}-confirm-button`}
          type="button"
          variant={destructive ? "destructive" : "primary"}
          onClick={onConfirm}
          loading={loading}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
