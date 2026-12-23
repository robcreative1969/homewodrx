// Checks the timer's station times (warm-ups give some moves a full minute).
// Run: npm run test:warmup
import assert from "node:assert/strict";
import { test } from "node:test";
const { stationTimes, stationAt, stationBeep } = await import("../src/lib/stationTimes.ts");

test("equal stations keep the times they always had, with and without rest between", () => {
  for (const gap of [0, 20]) for (const secs of [30, 40, 45, 60]) {
    const rows = Array.from({ length: 5 }, () => ({}));
    const t = stationTimes(rows, secs, gap);
    const slot = secs + gap;
    assert.equal(t.round, 5 * slot - gap);
    for (let s = 0; s < t.round; s++) {
      assert.equal(stationAt(t, s), Math.min(4, Math.floor(s / slot)));
      const inSlot = s % slot;
      assert.equal(stationBeep(t, gap, s), inSlot === 0 || (gap > 0 && inSlot === secs), `${gap} ${secs} ${s}`);
    }
    assert.equal(stationBeep(t, gap, t.round), true);
  }
});

test("a warm-up with one-minute moves", () => {
  const t = stationTimes([{ seconds: 30 }, { seconds: 60 }, { seconds: 30 }], 30, 0);
  assert.deepEqual(t.starts, [0, 30, 90]);
  assert.equal(t.round, 120);
  assert.deepEqual([0, 29.9, 30, 89.9, 90, 119].map((s) => stationAt(t, s)), [0, 0, 1, 1, 2, 2]);
  assert.deepEqual(Array.from({ length: 121 }, (_, s) => s).filter((s) => stationBeep(t, 0, s)), [0, 30, 90, 120]);
});
