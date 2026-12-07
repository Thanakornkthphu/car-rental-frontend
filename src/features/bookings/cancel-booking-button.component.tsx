"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/core/components/button.component";
import { ConfirmDialog } from "@/core/components/confirm-dialog.component";
import { cancelBookingAction } from "@/features/bookings/booking.action";
import { useQueryClient } from "@tanstack/react-query";
import { carsQueryKey } from "@/core/constants/query-key.constant";

interface CancelBookingButtonProps {
  bookingId: string;
}

export function CancelBookingButton({ bookingId }: CancelBookingButtonProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleConfirm() {
    setLoading(true);
    setError(null);
    try {
    const result = await cancelBookingAction(bookingId);
    if (!result.success) {
      setError(result.error);
      return;
    }
    setOpen(false);
    void queryClient.invalidateQueries({ queryKey: carsQueryKey });
    router.refresh();
    } catch {
      setError("Unable to cancel this booking. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <Button
        testId="cancel-booking-button"
        type="button"
        variant="ghost"
        className="font-normal text-red-600 underline hover:bg-transparent! dark:text-red-400"
        onClick={() => setOpen(true)}
      >
        Cancel booking
      </Button>
      {error && (
        <p className="text-sm text-red-500" data-testid="cancel-booking-error">
          {error}
        </p>
      )}
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={handleConfirm}
        title="Cancel booking"
        message="Are you sure you want to cancel this booking? This cannot be undone."
        confirmLabel="Cancel booking"
        cancelLabel="Keep booking"
        destructive
        loading={loading}
        testId="cancel-booking-confirm-dialog"
      />
    </div>
  );
}
