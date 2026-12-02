import assert from "node:assert/strict";
import { test } from "node:test";
import { quote } from "./rent/dates";

test("shop prices include VAT: the total is rate x days + fee, VAT is the share inside it", () => {
  const q = quote(2, 2800, "delivery", 100);
  assert.equal(q.subtotal, 5600);
  assert.equal(q.total, 5700);
  assert.equal(q.vat, 743.48);
  assert.deepEqual(quote(0, 2800, "collect", null).total, null);
});
