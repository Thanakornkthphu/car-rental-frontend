import assert from "node:assert/strict";
import { test } from "node:test";
import { getBookingSecondsLeft } from "./booking-expiry.util";

test("uses the API deadline and handles UTC offsets without subtracting the timezone again", () => {
  const now = Date.parse("2026-12-27T12:00:00Z");
  assert.equal(getBookingSecondsLeft("2026-12-27T12:15:00Z", now), 900);
  assert.equal(getBookingSecondsLeft("2026-12-27T19:15:00+07:00", now), 900);
});

test("keeps a partial second payable until the actual deadline, then stays expired", () => {
  const deadline = "2026-12-27T12:15:00Z";
  const at = Date.parse(deadline);
  assert.equal(getBookingSecondsLeft(deadline, at - 1), 1);
  assert.equal(getBookingSecondsLeft(deadline, at), 0);
  assert.equal(getBookingSecondsLeft(deadline, at + 1000), 0);
});

test("does not invent a deadline for missing or invalid API data", () => {
  assert.equal(getBookingSecondsLeft(undefined, Date.now()), null);
  assert.equal(getBookingSecondsLeft("invalid", Date.now()), null);
});
