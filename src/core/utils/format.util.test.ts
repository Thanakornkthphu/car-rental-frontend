import assert from "node:assert/strict";
import { test } from "node:test";
import { calculateTotalPrice, countRentalDays, formatDateTime } from "./format.util";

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
