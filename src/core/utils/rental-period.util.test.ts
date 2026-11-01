import assert from "node:assert/strict";
import { test } from "node:test";
import { combineDateTime, formatLocalDateTime, parseRentalPeriod, toDateTimeLocal } from "./rental-period.util";

test("formats selected dates and times consistently for summaries and date fields", () => {
  assert.equal(formatLocalDateTime("2026-01-28T16:30"), "28/01/2026, 16:30");
  assert.equal(formatLocalDateTime("2027-01-05T08:00"), "05/01/2027, 08:00");
  assert.equal(formatLocalDateTime(""), "");
});

test("keeps UTC dates unchanged when reading URL search parameters", (context) => {
  context.mock.timers.enable({ apis: ["Date"], now: Date.UTC(2026, 10, 1) });
  assert.deepEqual(parseRentalPeriod("2027-01-01T01:00:00.000Z", "2027-01-02T05:00:00.000Z"), {
    startDate: "2027-01-01T01:00:00.000Z",
    endDate: "2027-01-02T05:00:00.000Z",
  });
  assert.deepEqual(parseRentalPeriod("2027-01-01T01:00:00Z", "2027-01-02T05:00:00Z"), {
    startDate: "2027-01-01T01:00:00.000Z",
    endDate: "2027-01-02T05:00:00.000Z",
  });
});

test("combines a selected day and time, respecting the minimum date and time", () => {
  const day = new Date(2027, 0, 1);
  assert.equal(combineDateTime(day, "08:00", "2027-01-01T07:00"), "2027-01-01T08:00");
  assert.equal(combineDateTime(day, "08:00", "2027-01-01T08:30"), "2027-01-01T08:30");
  assert.equal(combineDateTime(new Date(2027, 0, 2), "01:15", "2027-01-01T08:30"), "2027-01-02T01:15");
  assert.equal(combineDateTime(day, "25:00", "2027-01-01T08:00"), "");
  assert.equal(combineDateTime(day, "08:61", "2027-01-01T08:00"), "");
  assert.equal(combineDateTime(new Date("invalid"), "08:00", "2027-01-01T08:00"), "");
  assert.equal(combineDateTime(day, "08:00", "invalid"), "");
});

test("rejects missing, repeated, invalid, non-UTC and reversed dates", (context) => {
  context.mock.timers.enable({ apis: ["Date"], now: Date.UTC(2026, 10, 1) });
  for (const [start, end] of [
    [undefined, undefined],
    ["2027-01-01T01:00:00Z", undefined],
    [undefined, "2027-01-02T05:00:00Z"],
    [["2027-01-01T01:00:00Z"], "2027-01-02T05:00:00Z"],
    ["invalidZ", "2027-01-02T05:00:00Z"],
    ["2027-01-01Z", "2027-01-02T05:00:00Z"],
    ["2027-02-30T01:00:00Z", "2027-03-05T05:00:00Z"],
    ["2027-01-01T08:00:00+07:00", "2027-01-02T05:00:00Z"],
    ["2027-01-02T05:00:00Z", "2027-01-01T01:00:00Z"],
    ["2027-01-01T01:00:00Z", "2027-01-01T01:00:00Z"],
    ["2020-01-01T01:00:00Z", "2020-01-02T05:00:00Z"],
  ] as const) {
    assert.equal(parseRentalPeriod(start as string | string[] | undefined, end), null);
  }
});

test("Thai input times round-trip to UTC without subtracting seven hours twice", () => {
  const previousTimezone = process.env.TZ;
  process.env.TZ = "Asia/Bangkok";
  try {
    assert.equal(new Date("2027-01-01T08:00").toISOString(), "2027-01-01T01:00:00.000Z");
    assert.equal(new Date("2027-01-02T12:00").toISOString(), "2027-01-02T05:00:00.000Z");
    assert.equal(toDateTimeLocal("2027-01-01T01:00:00.000Z"), "2027-01-01T08:00");
    assert.equal(toDateTimeLocal("2027-01-02T05:00:00.000Z"), "2027-01-02T12:00");
    assert.equal(toDateTimeLocal(), "");
  } finally {
    if (previousTimezone === undefined) delete process.env.TZ;
    else process.env.TZ = previousTimezone;
  }
});
