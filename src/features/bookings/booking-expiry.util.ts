export function getBookingSecondsLeft(expiresAt: string | undefined, now: number): number | null {
  const remaining = (Date.parse(expiresAt ?? "") - now) / 1000;
  return Number.isFinite(remaining) ? Math.max(0, Math.ceil(remaining)) : null;
}
