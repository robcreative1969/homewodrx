// Checks The Daily 20's variety rules on the real movement list.
// Run: npm run test:daily20   (reads the public movement list, so it needs the internet
// and NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY from .env.local)
// ENV_FILE=path/to/.env.local to read the keys from elsewhere (a worktree, say).
// DAYS=60 npm run test:daily20 checks more days; VERBOSE=1 prints every workout.
import assert from "node:assert/strict";
import fs from "node:fs";
import { register } from "node:module";
import { test } from "node:test";

// src/lib imports its neighbours without ".ts"; let Node find them.
register(
  "data:text/javascript," +
    encodeURIComponent(`export async function resolve(s, c, next) {
      if (s.startsWith("./") && !/\\.[a-z]+$/.test(s)) return next(s + ".ts", c);
      return next(s, c);
    }`),
);
const { plannedDaily20, shiftDate, daySettings, DEFAULT_DAILY_CONFIG, VARIETY_START } = await import("../src/lib/dailyPlan.ts");
const { GROUP_OF, MOVEMENT_PATTERNS, patternOf } = await import("../src/lib/movementPatterns.ts");
const { GEAR_SWAPS, MOVES, gearSwapsFor } = await import("../src/lib/gearSwaps.ts");

const env = { ...process.env };
try {
  for (const line of fs.readFileSync(process.env.ENV_FILE ?? new URL("../.env.local", import.meta.url), "utf8").split("\n")) {
    const m = line.match(/^([A-Z_]+)=(.*)$/);
    if (m && !env[m[1]]) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
} catch {}
const url = env.NEXT_PUBLIC_SUPABASE_URL;
const key = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const get = async (path) => {
  const r = await fetch(`${url}/rest/v1/${path}`, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
  if (!r.ok) throw new Error(`${path}: ${r.status}`);
  return r.json();
};

// The same shape loadMovementPool() builds.
const rows = await get("movements?select=name,slug,equipment_category,tags,movement_pattern,tabata_suitable,timed,wod_tip,beginner_reps,intermediate_reps,advanced_reps&daily_wod_eligible=eq.true&order=name");
const pool = rows.map((m) => {
  const { pattern, family } = patternOf(m.slug, m.movement_pattern);
  return {
    name: m.name, slug: m.slug, tip: m.wod_tip ?? "", equipment: m.equipment_category || "bodyweight", tags: m.tags ?? [],
    pattern: m.movement_pattern ?? null, tabata: !!m.tabata_suitable, timed: !!m.timed,
    reps: { beginner: m.beginner_reps, intermediate: m.intermediate_reps, advanced: m.advanced_reps },
    move: { pattern, group: GROUP_OF[pattern], family },
  };
});
const cfgRow = (await get("daily_wod_config?select=config"))[0];
const config = { ...DEFAULT_DAILY_CONFIG, ...(cfgRow?.config ?? {}) };
const moveOf = new Map(pool.map((m) => [m.slug, m.move]));

const DAYS = Number(process.env.DAYS ?? 30);
const start = new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" }) > VARIETY_START
  ? new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" }) : VARIETY_START;
const dates = Array.from({ length: DAYS }, (_, i) => shiftDate(start, i));
let within3 = 0;
const plan = dates.map((d) => ({ date: d, ...daySettings(d, config), w: plannedDaily20(d, pool, config) }));

test("every Daily 20 movement has a pattern", () => {
  assert.deepEqual(pool.filter((m) => !MOVEMENT_PATTERNS[m.slug]).map((m) => m.slug), []);
});

test(`${DAYS} days: no movement or near-duplicate on back-to-back days`, () => {
  for (let i = 1; i < plan.length; i++) {
    const before = plan[i - 1].w.rows.map((r) => r.slug);
    const fams = new Set(before.map((s) => moveOf.get(s).family));
    for (const r of plan[i].w.rows) {
      assert.ok(!before.includes(r.slug), `${plan[i].date}: ${r.slug} was also in ${plan[i - 1].date}`);
      assert.ok(!fams.has(moveOf.get(r.slug).family), `${plan[i].date}: ${r.slug} is a near-duplicate of ${plan[i - 1].date}`);
    }
  }
});

test(`${DAYS} days: few repeats within 3 days`, () => {
  // Allowed only when it keeps a workout's patterns balanced; reported in the summary.
  let n = 0;
  for (let i = 0; i < plan.length; i++)
    for (let j = Math.max(0, i - 3); j < i; j++) n += plan[i].w.rows.filter((r) => plan[j].w.rows.some((x) => x.slug === r.slug)).length;
  within3 = n;
  assert.ok(n <= plan.length / 5, `${n} repeats within 3 days`);
});

test(`${DAYS} days: no repeated family, and no repeated pattern while unused ones were left`, () => {
  for (const p of plan) {
    const moves = p.w.rows.map((r) => moveOf.get(r.slug));
    const fams = moves.map((m) => m.family);
    assert.equal(new Set(fams).size, fams.length, `${p.date}: two from one family (${fams})`);
    const pats = moves.map((m) => m.pattern);
    if (["lower-body", "legs-glutes"].includes(p.bodyFocus)) {
      const legPatterns = ["squat", "lunge", "lateral", "plyo", "hinge", "glutes"];
      const expectDistinct = Math.min(pats.length, legPatterns.length);
      assert.ok(new Set(pats).size >= expectDistinct, `${p.date}: leg patterns ${pats}`);
      assert.ok(pats.some((x) => ["squat", "lunge", "lateral"].includes(x)) && pats.some((x) => ["hinge", "glutes"].includes(x)), `${p.date}: needs a knee and a hip movement (${pats})`);
    }
  }
});

const NO_GEAR = new Set(["bodyweight", "running"]);

test("every gear movement the Daily 20 can pick has a no-gear swap", () => {
  const gear = pool.filter((m) => !NO_GEAR.has(m.equipment) && config.equipment.some((e) => m.equipment.startsWith(e)));
  const missing = gear.filter((m) => !GEAR_SWAPS[m.slug]).map((m) => `${m.slug} (${m.equipment})`);
  assert.ok(gear.length > 40, `only ${gear.length} gear movements found`);
  assert.deepEqual(missing, [], "add these to src/lib/gearSwaps.ts");
  const extra = pool.filter((m) => NO_GEAR.has(m.equipment) && GEAR_SWAPS[m.slug]).map((m) => m.slug);
  assert.deepEqual(extra, [], "bodyweight moves don't need a swap");
});

test("every linked swap is a bodyweight movement with the same name", async () => {
  const all = new Map((await get("movements?select=name,slug,equipment_category")).map((m) => [m.slug, m]));
  const bad = Object.entries(GEAR_SWAPS)
    .filter(([, s]) => s.slug)
    .filter(([, s]) => { const m = all.get(s.slug); return !m || !NO_GEAR.has(m.equipment_category) || m.name !== s.swap; })
    .map(([from, s]) => `${from} -> ${s.slug} "${s.swap}" (site has ${JSON.stringify(all.get(s.slug)?.name ?? null)})`);
  assert.deepEqual(bad, []);
  const badNames = Object.entries(MOVES).filter(([slug, name]) => { const m = all.get(slug); return !m || !NO_GEAR.has(m.equipment_category) || m.name !== name; });
  assert.deepEqual(badNames, []);
});

test(`${DAYS} days: no swap repeats a move or another swap in the same workout`, () => {
  const clashes = [];
  for (const { date, w } of plan) {
    const slugs = (w?.rows ?? []).map((r) => r.slug);
    const keys = gearSwapsFor(slugs).filter(Boolean).map((s) => s.slug ?? s.swap);
    const seen = new Set(slugs);
    for (const k of keys) { if (seen.has(k)) clashes.push(`${date}: ${k}`); seen.add(k); }
  }
  assert.deepEqual(clashes, []);
  // Today's workout has two squats; the second gets a different swap.
  const two = gearSwapsFor(["dumbbell-front-squat", "kb-goblet-squats", "air-squats"]);
  assert.deepEqual(two.map((s) => s?.slug ?? null), ["sumo-squats", "jump-squats", null]);
});

test("summary", () => {
  let backToBack = 0, nearDup = 0;
  for (let i = 1; i < plan.length; i++) {
    const prev = plan[i - 1].w.rows.map((r) => r.slug);
    for (const r of plan[i].w.rows) {
      if (prev.includes(r.slug)) backToBack++;
      if (prev.some((s) => moveOf.get(s).family === moveOf.get(r.slug).family)) nearDup++;
    }
  }
  console.log(`\n${DAYS} days from ${dates[0]}: ${backToBack} back-to-back repeats, ${nearDup} back-to-back near-duplicates, ${within3} repeats 2-3 days apart`);
  for (const p of plan) {
    const line = p.w.rows.map((r) => `${r.slug} (${moveOf.get(r.slug).pattern})`).join(", ");
    if (process.env.VERBOSE || ["lower-body", "legs-glutes"].includes(p.bodyFocus) || p === plan[0])
      console.log(`${p.date} ${p.bodyFocus.padEnd(11)} ${p.format.padEnd(8)} ${line}`);
  }
});
