import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CARD_BRANDS, getCardBrand } from "./card-brand.util";

test("shows Visa while typing and handles pasted spaces", () => {
  for (const value of ["4", "4111111", "4111 1111 1111 1111"]) {
    assert.equal(getCardBrand(value)?.name, "Visa");
    assert.equal(getCardBrand(value)?.image, "/images/credit-cards/visa.svg");
  }
});

test("detects both Mastercard prefix series without including adjacent ranges", () => {
  for (const value of ["51", "55", "2221", "2300", "2719", "2720"]) {
    assert.equal(getCardBrand(value)?.name, "Mastercard");
  }
  for (const value of ["50", "56", "2", "222", "2220", "2721"]) {
    assert.equal(getCardBrand(value), null);
  }
});

test("detects both American Express prefixes", () => {
  assert.equal(getCardBrand("34")?.name, "American Express");
  assert.equal(getCardBrand("37")?.name, "American Express");
  assert.equal(getCardBrand("33"), null);
});

test("detects JCB prefixes and their boundaries", () => {
  for (const value of ["3528", "3589", "1800", "2131"]) {
    assert.equal(getCardBrand(value)?.name, "JCB");
  }
  for (const value of ["35", "3527", "3590"]) {
    assert.equal(getCardBrand(value), null);
  }
});

test("removes the icon for empty, incomplete, or unrecognized numbers", () => {
  for (const value of ["", " ", "3", "5", "6", "999999"]) {
    assert.equal(getCardBrand(value), null);
  }
});

test("renders every card brand at the same size without distorting its SVG", () => {
  const slotWidth = 32;
  const slotHeight = 20;
  for (const brand of Object.values(CARD_BRANDS)) {
    const svg = readFileSync(join(process.cwd(), "public", brand.image.slice(1)), "utf8");
    const sourceWidth = Number(svg.match(/\bwidth="([\d.]+)"/)?.[1]);
    const sourceHeight = Number(svg.match(/\bheight="([\d.]+)"/)?.[1]);
    assert.ok(sourceWidth > 0 && sourceHeight > 0);
    assert.equal(brand.width, slotWidth, brand.name);
    assert.equal(brand.height, slotHeight, brand.name);
    assert.equal(brand.width * sourceHeight, brand.height * sourceWidth, brand.name);
  }
});
