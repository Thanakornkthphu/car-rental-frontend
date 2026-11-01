import assert from "node:assert/strict";
import { test } from "node:test";
import { getCarImages, toCar, type ApiCar } from "./car.util";

const API_CAR: ApiCar = {
  _id: "car-01",
  brand: "Toyota",
  model: "Ativ",
  year: 2026,
  pricePerDay: 500,
};

test("preserves the cover and additional images from the API", () => {
  const car = toCar({ ...API_CAR, image: "/cover.jpg", images: ["/side.jpg", "/rear.jpg"] });
  assert.equal(car.image, "/cover.jpg");
  assert.deepEqual(car.images, ["/side.jpg", "/rear.jpg"]);
  assert.deepEqual(getCarImages(car), ["/cover.jpg", "/side.jpg", "/rear.jpg"]);
});

test("puts the cover first without duplicating it or other thumbnails", () => {
  const images = ["/cover.jpg", "/side.jpg", "/side.jpg"];
  assert.deepEqual(getCarImages({ image: "/cover.jpg", images }), ["/cover.jpg", "/side.jpg"]);
  assert.deepEqual(images, ["/cover.jpg", "/side.jpg", "/side.jpg"]);
});

test("uses additional images when the cover is missing and ignores blank image URLs", () => {
  assert.deepEqual(getCarImages({ image: null, images: ["", "  ", "/side.jpg"] }), ["/side.jpg"]);
  assert.deepEqual(getCarImages({ image: "", images: ["/side.jpg"] }), ["/side.jpg"]);
});

test("handles older API records without image fields and records with null images", () => {
  assert.deepEqual(getCarImages(toCar(API_CAR)), []);
  assert.deepEqual(getCarImages(toCar({ ...API_CAR, image: null, images: null })), []);
});
