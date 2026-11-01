"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { CalendarDays } from "lucide-react";
import { DayButton, DayPicker, NextMonthButton, PreviousMonthButton, useDayPicker, type DayButtonProps } from "@daypicker/react";
import { Input } from "@/core/components/input.component";
import { Select } from "@/core/components/select.component";
import { Button } from "@/core/components/button.component";
import { combineDateTime, toDateTimeLocal } from "@/core/utils/rental-period.util";
import "@daypicker/react/style.css";

interface DateTimeInputProps {
  label: string;
  placeholder: string;
  testId: string;
  value: string;
  min: string;
  onChange: (value: string) => void;
  required?: boolean;
}

const DEFAULT_TIME = "09:00";
const POPOVER_GAP = 8;
const HOURS_PER_DAY = 24;
const MINUTES_PER_HOUR = 60;
const HOURS = Array.from({ length: HOURS_PER_DAY }, (_, hour) => String(hour).padStart(2, "0"));
const MINUTES = Array.from({ length: MINUTES_PER_HOUR }, (_, minute) => String(minute).padStart(2, "0"));
const DATE_TIME_FORMATTER = new Intl.DateTimeFormat("en-GB", { dateStyle: "short", timeStyle: "short" });

function CalendarDayButton(props: DayButtonProps) {
  const { dayPickerProps } = useDayPicker();
  const date = toDateTimeLocal(props.day.date.toISOString()).slice(0, 10);
  return <DayButton {...props} data-testid={`${dayPickerProps.id}-day-${date}`} />;
}

function CalendarNextMonthButton(props: ComponentProps<typeof NextMonthButton>) {
  const { dayPickerProps } = useDayPicker();
  return <NextMonthButton {...props} data-testid={`${dayPickerProps.id}-next-month-button`} />;
}

function CalendarPreviousMonthButton(props: ComponentProps<typeof PreviousMonthButton>) {
  const { dayPickerProps } = useDayPicker();
  return <PreviousMonthButton {...props} data-testid={`${dayPickerProps.id}-previous-month-button`} />;
}

const CALENDAR_COMPONENTS = {
  DayButton: CalendarDayButton,
  NextMonthButton: CalendarNextMonthButton,
  PreviousMonthButton: CalendarPreviousMonthButton,
};

export function DateTimeInput({ label, placeholder, testId, value, min, onChange, required }: DateTimeInputProps) {
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const selected = value ? new Date(value) : undefined;
  const minimumDay = new Date(min);
  minimumDay.setHours(0, 0, 0, 0);
  const time = value.slice(11, 16) || DEFAULT_TIME;
  const isMinimumDay = value.slice(0, 10) === min.slice(0, 10);
  const minimumHour = Number(min.slice(11, 13));
  const minimumMinute = Number(min.slice(14, 16));
  const panelId = `${testId}-dialog`;

  useLayoutEffect(() => {
    if (!isOpen) return;
    function positionPanel() {
      const input = inputRef.current;
      const panel = panelRef.current;
      if (!input || !panel) return;
      const rect = input.getBoundingClientRect();
      const left = Math.max(POPOVER_GAP, Math.min(rect.left, document.documentElement.clientWidth - panel.offsetWidth - POPOVER_GAP));
      const spaceAbove = Math.max(0, rect.top - POPOVER_GAP * 2);
      const spaceBelow = Math.max(0, window.innerHeight - rect.bottom - POPOVER_GAP * 2);
      const placeBelow = spaceBelow >= panel.scrollHeight || spaceBelow >= spaceAbove;
      panel.style.left = `${left}px`;
      panel.style.maxHeight = `${placeBelow ? spaceBelow : spaceAbove}px`;
      panel.style.top = placeBelow ? `${rect.bottom + POPOVER_GAP}px` : "auto";
      panel.style.bottom = placeBelow ? "auto" : `${window.innerHeight - rect.top + POPOVER_GAP}px`;
    }
    positionPanel();
    window.addEventListener("resize", positionPanel);
    window.addEventListener("scroll", positionPanel, true);
    return () => {
      window.removeEventListener("resize", positionPanel);
      window.removeEventListener("scroll", positionPanel, true);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    function closeOutside(event: Event) {
      const target = event.target as Node;
      if (!inputRef.current?.contains(target) && !panelRef.current?.contains(target)) setIsOpen(false);
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setIsOpen(false);
        inputRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  function closePicker() {
    setIsOpen(false);
    inputRef.current?.focus();
  }

  return (
    <div className="relative min-w-0">
      <Input
        ref={inputRef}
        label={label}
        labelAs="span"
        testId={testId}
        className="w-full min-w-0 cursor-pointer pr-10"
        placeholder={placeholder}
        value={selected ? DATE_TIME_FORMATTER.format(selected) : ""}
        readOnly
        autoComplete="off"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
        onClick={() => setIsOpen((open) => !open)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setIsOpen((open) => !open);
          }
        }}
        required={required}
      />
      <CalendarDays className="pointer-events-none absolute right-3 bottom-3 size-4 text-muted-foreground" aria-hidden="true" />
      {isOpen && createPortal(
        <div ref={panelRef} id={panelId} role="dialog" aria-label={label} className="fixed z-50 max-h-[calc(100dvh-16px)] w-[320px] max-w-[calc(100vw-16px)] overflow-y-auto rounded-card border border-border bg-background p-4 text-foreground shadow-xl">
          <DayPicker
            id={`${testId}-calendar`}
            mode="single"
            selected={selected}
            defaultMonth={selected && selected >= minimumDay ? selected : minimumDay}
            startMonth={minimumDay}
            disabled={{ before: minimumDay }}
            required
            autoFocus
            components={CALENDAR_COMPONENTS}
            style={{
              "--rdp-accent-color": "var(--brand)",
              "--rdp-day-width": "40px",
              "--rdp-day-height": "36px",
              "--rdp-day_button-width": "36px",
              "--rdp-day_button-height": "32px",
            } as CSSProperties}
            onSelect={(day) => { if (day) onChange(combineDateTime(day, time, min)); }}
          />
          <div className="mt-3 grid grid-cols-2 gap-3 border-t border-border pt-3">
            <Select
              label="Hour"
              testId={`${testId}-hour-select`}
              value={time.slice(0, 2)}
              disabled={!selected}
              options={HOURS.map((hour) => ({ label: hour, value: hour, disabled: isMinimumDay && Number(hour) < minimumHour }))}
              onChange={(event) => { if (selected) onChange(combineDateTime(selected, `${event.target.value}:${time.slice(3, 5)}`, min)); }}
            />
            <Select
              label="Minute"
              testId={`${testId}-minute-select`}
              value={time.slice(3, 5)}
              disabled={!selected}
              options={MINUTES.map((minute) => ({ label: minute, value: minute, disabled: isMinimumDay && Number(time.slice(0, 2)) === minimumHour && Number(minute) < minimumMinute }))}
              onChange={(event) => { if (selected) onChange(combineDateTime(selected, `${time.slice(0, 2)}:${event.target.value}`, min)); }}
            />
          </div>
          <div className="mt-4 flex justify-between gap-3">
            <Button type="button" variant="ghost" testId={`${testId}-clear-button`} onClick={() => { onChange(""); closePicker(); }}>Clear</Button>
            <Button type="button" testId={`${testId}-done-button`} disabled={!selected} onClick={closePicker}>Done</Button>
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}
