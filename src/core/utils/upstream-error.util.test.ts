import assert from "node:assert/strict";
import { test } from "node:test";
import { getUpstreamError } from "./upstream-error.util";

test("treats a Cloudflare challenge as service unavailability rather than invalid credentials", () => {
  for (const status of [200, 403, 429, 503]) {
    assert.deepEqual(getUpstreamError(status, { "cf-mitigated": "challenge", "content-type": "text/html" }), {
      status: 503, message: "The service is temporarily unavailable. Please try again later.",
    });
  }
});

test("does not mistake an API authorization response for a browser challenge", () => {
  for (const status of [200, 201, 400, 401, 403, 429]) {
    assert.equal(getUpstreamError(status, { "content-type": "application/json" }), null);
  }
});

test("handles non-JSON throttling and unexpected HTML without returning HTML to the user", () => {
  assert.equal(getUpstreamError(429, { "content-type": "text/plain" })?.status, 429);
  assert.equal(getUpstreamError(200, { "content-type": "Text/HTML; charset=UTF-8" })?.status, 502);
  assert.equal(getUpstreamError(204, {}) , null);
});
