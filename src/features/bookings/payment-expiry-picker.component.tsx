"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/core/components/button.component";
import { Modal } from "@/core/components/modal.component";

interface PaymentExpiryPickerProps {
  month: string;
  year: string;
  disabled: boolean;
  onChange: (month: string, year: string) => void;
}

const MONTHS = Array.from({ length: 12 }, (_, index) => String(index + 1).padStart(2, "0"));
const EXPIRY_YEAR_COUNT = 20;
const PICKER_ID = "payment-expiry-picker";
const FIELD_ID = "payment-expiry-date-input";
const LIST_CLASSES = "h-60 w-full overflow-y-auto rounded-button-full border border-border bg-background p-1 text-center text-base text-foreground focus-visible:outline-2 focus-visible:outline-brand dark:bg-surface [&_option]:px-3 [&_option]:py-3";

export function PaymentExpiryPicker({ month, year, disabled, onChange }: PaymentExpiryPickerProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState({ month: "", year: "" });
  const monthRef = useRef<HTMLSelectElement>(null);
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: EXPIRY_YEAR_COUNT }, (_, index) => String(currentYear + index));
  const value = month && year ? `${month} / ${year.slice(-2)}` : "";

  useEffect(() => {
    if (open) monthRef.current?.focus();
  }, [open]);

  function openPicker() {
    const today = new Date();
    setDraft({
      month: month || String(today.getMonth() + 1).padStart(2, "0"),
      year: year || String(today.getFullYear()),
    });
    setOpen(true);
  }

  function closePicker() {
    setOpen(false);
  }

  function confirmPicker() {
    onChange(draft.month, draft.year);
    closePicker();
  }

  function handlePickerKeyDown(event: React.KeyboardEvent<HTMLSelectElement>) {
    if (event.key !== "Enter") return;
    event.preventDefault();
    confirmPicker();
  }

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <span id={`${FIELD_ID}-label`} className="text-sm font-medium text-foreground">Expiry date</span>
        <button
          type="button"
          data-testid={FIELD_ID}
          aria-labelledby={`${FIELD_ID}-label${value ? ` ${FIELD_ID}-value` : ""}`}
          aria-haspopup="dialog"
          aria-controls={PICKER_ID}
          aria-expanded={open}
          disabled={disabled}
          onClick={openPicker}
          className="h-10 w-full rounded-button-full border border-border bg-background px-3 text-left text-sm text-foreground focus-visible:outline-2 focus-visible:outline-brand disabled:opacity-50 dark:bg-surface"
        >
          <span id={`${FIELD_ID}-value`}>{value || <span className="text-muted-foreground">MM / YY</span>}</span>
        </button>
      </div>
      <Modal open={open} onClose={closePicker} title="Card expiry date" testId={PICKER_ID}>
        {open && (
          <>
            <p className="mb-4 text-sm text-muted-foreground">Scroll to choose the month and year shown on your card.</p>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <span id={`${PICKER_ID}-month-label`} className="text-sm font-medium">Month</span>
                <select
                  ref={monthRef}
                  id={`${PICKER_ID}-month`}
                  aria-labelledby={`${PICKER_ID}-month-label`}
                  data-testid="payment-expiry-month-select"
                  size={5}
                  value={draft.month}
                  onChange={(event) => setDraft((current) => ({ ...current, month: event.target.value }))}
                  onKeyDown={handlePickerKeyDown}
                  className={LIST_CLASSES}
                >
                  {MONTHS.map((value) => <option key={value} value={value} data-testid={`payment-expiry-month-option-${value}`}>{value}</option>)}
                </select>
              </div>
              <div className="flex flex-col gap-2">
                <span id={`${PICKER_ID}-year-label`} className="text-sm font-medium">Year</span>
                <select
                  id={`${PICKER_ID}-year`}
                  aria-labelledby={`${PICKER_ID}-year-label`}
                  data-testid="payment-expiry-year-select"
                  size={5}
                  value={draft.year}
                  onChange={(event) => setDraft((current) => ({ ...current, year: event.target.value }))}
                  onKeyDown={handlePickerKeyDown}
                  className={LIST_CLASSES}
                >
                  {years.map((value) => <option key={value} value={value} data-testid={`payment-expiry-year-option-${value}`}>{value}</option>)}
                </select>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" variant="outline" testId="payment-expiry-cancel-button" onClick={closePicker}>Cancel</Button>
              <Button type="button" testId="payment-expiry-confirm-button" onClick={confirmPicker}>Confirm</Button>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}
