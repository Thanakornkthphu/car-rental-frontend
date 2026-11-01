import type { RentalPeriod } from "../types/rental-period.type";
import { isValidDateRange } from "./validation.util";

const LOCAL_DATE_TIME_FORMATTER = new Intl.DateTimeFormat("en-GB", { dateStyle: "short", timeStyle: "short" });

export function formatLocalDateTime(value: string): string {
  return value ? LOCAL_DATE_TIME_FORMATTER.format(new Date(value)) : "";
}

export function parseRentalPeriod(
  startDate: string | string[] | undefined,
  endDate: string | string[] | undefined,
): RentalPeriod | null {
  if (typeof startDate !== "string" || typeof endDate !== "string") return null;
  const isoUtcPattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/;
  if (!isoUtcPattern.test(startDate) || !isoUtcPattern.test(endDate) || !isValidDateRange(startDate, endDate)) return null;
  const start = new Date(startDate).toISOString();
  const end = new Date(endDate).toISOString();
  if (start.slice(0, 19) !== startDate.slice(0, 19) || end.slice(0, 19) !== endDate.slice(0, 19)) return null;
  return { startDate: start, endDate: end };
}

export function toDateTimeLocal(iso?: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function combineDateTime(day: Date, time: string, min: string): string {
  const minimum = new Date(min);
  if (Number.isNaN(day.getTime()) || Number.isNaN(minimum.getTime()) || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) return "";
  const [hours, minutes] = time.split(":").map(Number);
  const selected = new Date(day);
  selected.setHours(hours, minutes, 0, 0);
  return toDateTimeLocal(new Date(Math.max(selected.getTime(), minimum.getTime())).toISOString());
}
