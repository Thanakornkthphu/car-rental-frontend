import assert from "node:assert/strict";
import { test } from "node:test";
import { calculateTotalPrice, countRentalDays, formatDate, formatDateTime, formatTime } from "./format.util";

test("rental pricing matches the backend's three-hour grace period", () => {
  const start = "2027-01-01T01:00:00.000Z";
  for (const [end, expectedDays] of [
    ["2027-01-01T02:00:00.000Z", 1],
    ["2027-01-02T01:00:00.000Z", 1],
    ["2027-01-02T04:00:00.000Z", 1],
    ["2027-01-02T04:00:00.001Z", 2],
    ["2027-01-02T05:00:00.000Z", 2],
    ["2027-01-03T04:00:00.000Z", 2],
    ["2027-01-03T04:00:00.001Z", 3],
  ] as const) {
    assert.equal(countRentalDays(start, end), expectedDays);
    assert.equal(calculateTotalPrice(500, start, end), expectedDays * 500);
  }
});

test("shows the selected UTC time as Thai time in the booking summary", () => {
  assert.equal(formatDateTime("2027-01-01T01:00:00.000Z"), "1 Jan 2027, 08:00");
  assert.equal(formatDateTime("2027-01-02T05:00:00.000Z"), "2 Jan 2027, 12:00");
});

test("formats booking times as compact am/pm times in Thailand, including noon and midnight", () => {
  assert.equal(formatTime("2027-01-01T03:30:00.000Z"), "10:30am");
  assert.equal(formatTime("2027-01-01T04:30:00.000Z"), "11:30am");
  assert.equal(formatTime("2027-01-01T05:00:00.000Z"), "12:00pm");
  assert.equal(formatTime("2026-12-31T17:00:00.000Z"), "12:00am");
});

test("keeps the booking date and time in the same Thai time zone across a UTC day boundary", () => {
  const pickup = "2026-12-31T17:30:00.000Z";
  assert.equal(formatDate(pickup), "01 Jan 2027");
  assert.equal(formatTime(pickup), "12:30am");
});
