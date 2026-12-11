import assert from "node:assert/strict";
import { test } from "node:test";
import { ipFromHeaders } from "./client-ip";

test("a faked X-Forwarded-For does not change the key behind Cloudflare", () => {
  const h = new Headers({ "cf-connecting-ip": "203.0.113.7", "x-forwarded-for": "1.2.3.4, 203.0.113.7" });
  assert.equal(ipFromHeaders(h), "203.0.113.7");
});

test("without Cloudflare, falls back to the first forwarded address", () => {
  assert.equal(ipFromHeaders(new Headers({ "x-forwarded-for": "10.0.0.1, 10.0.0.2" })), "10.0.0.1");
  assert.equal(ipFromHeaders(new Headers()), "");
});
