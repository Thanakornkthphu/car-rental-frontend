import assert from "node:assert/strict";
import { test } from "node:test";
import type { Booking } from "../../core/types/booking.type";
import type { Car } from "../../core/types/car.type";
import { filterBookings, getBookingsHref } from "./booking-filter.util";

const TOYOTA: Car = {
  _id: "toyota-01", brand: "Toyota", model: "Ativ", year: 2026, licensePlate: "",
  pricePerDay: 500, color: "white", seats: 4, transmission: "auto", fuelType: "petrol",
  image: null, images: [], available: true, createdAt: "", updatedAt: "",
};
const HONDA: Car = { ...TOYOTA, _id: "honda-01", brand: "Honda", model: "Civic" };
const CARS = new Map([[TOYOTA._id, TOYOTA], [HONDA._id, HONDA]]);

function booking(id: string, car = TOYOTA._id): Booking {
  return {
    _id: id, car, userId: "user-01", startDate: "2027-01-01T01:00:00.000Z",
    endDate: "2027-01-02T01:00:00.000Z", totalPrice: 500, status: "confirmed",
    createdAt: "", updatedAt: "",
  };
}

test("searches brand and model without case sensitivity and ignores surrounding spaces", () => {
  const bookings = [booking("booking-01"), booking("booking-02", HONDA._id)];
  assert.deepEqual(filterBookings(bookings, CARS, "  TOYOTA ativ  "), [bookings[0]]);
  assert.deepEqual(filterBookings(bookings, CARS, "civic"), [bookings[1]]);
});

test("finds a matching booking outside the first page of ten results", () => {
  const bookings = Array.from({ length: 12 }, (_, index) => booking(`booking-${index}`, index === 11 ? HONDA._id : TOYOTA._id));
  assert.deepEqual(filterBookings(bookings, CARS, "honda"), [bookings[11]]);
});

test("searches partial booking IDs even when the car is missing", () => {
  const bookings = [booking("ABC-1234", "deleted-car")];
  assert.deepEqual(filterBookings(bookings, CARS, "abc-12"), bookings);
});

test("returns all bookings for a blank search and no matches for an unknown car", () => {
  const bookings = [booking("booking-01")];
  assert.deepEqual(filterBookings(bookings, CARS, "  "), bookings);
  assert.deepEqual(filterBookings(bookings, CARS, "Tesla"), []);
});

test("keeps search and sorting when changing status and safely encodes the search", () => {
  const url = new URL(getBookingsHref({ status: "pending", search: "รถ & Toyota", sort: "price-asc" }), "http://localhost");
  assert.equal(url.searchParams.get("status"), "pending");
  assert.equal(url.searchParams.get("search"), "รถ & Toyota");
  assert.equal(url.searchParams.get("sort"), "price-asc");
  assert.equal(url.searchParams.has("page"), false);
});

test("clears the status while preserving search and omits empty or default filters", () => {
  const url = new URL(getBookingsHref({ search: "  Toyota  ", sort: "oldest" }), "http://localhost");
  assert.equal(url.searchParams.has("status"), false);
  assert.equal(url.searchParams.get("search"), "Toyota");
  assert.equal(url.searchParams.get("sort"), "oldest");
  assert.equal(getBookingsHref({ search: " ", sort: "newest" }), "/bookings");
});
