const THB_FORMATTER = new Intl.NumberFormat("th-TH", {
  style: "currency",
  currency: "THB",
  maximumFractionDigits: 0,
});

const DATE_FORMATTER = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Bangkok",
});

const TIME_FORMATTER = new Intl.DateTimeFormat("en-GB", {
  hour: "numeric",
  minute: "2-digit",
  hourCycle: "h12",
  timeZone: "Asia/Bangkok",
});

export function formatCurrencyTHB(amount: number): string {
  return THB_FORMATTER.format(amount);
}

export function formatDate(iso: string): string {
  return DATE_FORMATTER.format(new Date(iso));
}

export function formatTime(iso: string): string {
  return TIME_FORMATTER.format(new Date(iso)).replace(/\s/g, "");
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Bangkok" }).format(new Date(iso));
}

export function countRentalDays(startDate: string, endDate: string): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  const gracePeriodMs = 3 * 60 * 60 * 1000;
  const durationMs = new Date(endDate).getTime() - new Date(startDate).getTime();
  const fullDays = Math.floor(durationMs / msPerDay);
  const extraDay = durationMs % msPerDay > gracePeriodMs ? 1 : 0;
  return Math.max(1, fullDays + extraDay);
}

export function calculateTotalPrice(pricePerDay: number, startDate: string, endDate: string): number {
  return pricePerDay * countRentalDays(startDate, endDate);
}

export function maskCardNumber(cardNumber: string): string {
  return cardNumber.replace(/\s/g, "").slice(-4);
}
