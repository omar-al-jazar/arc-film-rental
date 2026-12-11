import assert from "node:assert/strict";
import { test } from "node:test";
import { jsonLdScript, localBusinessJsonLd } from "./rent/seo";

test("business data carries the WhatsApp number in international form", () => {
  const data = localBusinessJsonLd({ whatsapp: "0551234567", description: "d" });
  assert.equal(data.telephone, "+966551234567");
  assert.equal(data.address.addressLocality, "Riyadh");
  assert.equal(data.address.postalCode, "12791");
  assert.deepEqual([data.geo.latitude, data.geo.longitude], [24.59032, 46.69236]);
  assert.equal(data.openingHoursSpecification.dayOfWeek.length, 7);
});

test("no number means no telephone field", () => {
  assert.equal("telephone" in localBusinessJsonLd({ whatsapp: null, description: "d" }), false);
});

test("JSON-LD cannot close its script tag", () => {
  assert.ok(!jsonLdScript({ x: "</script><script>alert(1)</script>" }).includes("<"));
});
