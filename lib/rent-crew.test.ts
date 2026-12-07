import assert from "node:assert/strict";
import { test } from "node:test";
import { crewDays, crewRequestText } from "./rent/crew";

test("crew days count shoot days: the 10th to the 12th is 3, one day is 1", () => {
  assert.equal(crewDays("2026-12-10", "2026-12-12"), 3);
  assert.equal(crewDays("2026-12-10", "2026-12-10"), 1);
});

test("crew request lists only picked roles, with counts, dates and name", () => {
  const text = crewRequestText(
    { counts: { gaffer: 1, "light-assistant": 2, dit: 0 }, start: "2026-12-10", end: "2026-12-11", name: " Omar ", note: "" },
    "ar"
  );
  assert.equal(
    text,
    "هلا، أبي طاقم تصوير:\n- رئيس الإضاءة (Gaffer) × 1\n- مساعد إضاءة (Light assistant) × 2\nمن 2026-12-10 إلى 2026-12-11 (2 أيام).\nالاسم: Omar\nوش السعر اليومي؟"
  );
  assert.ok(!text.includes("DIT"));
});
