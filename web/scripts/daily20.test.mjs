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
const { squatPairOk } = await import("../src/lib/generator.ts");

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
// Movements waiting for Rob's SQL (supabase/migrations/20261202_bodyweight_pulls.sql).
// SIM_NEW=1 adds them as if the SQL had run.
const PENDING = JSON.parse(fs.readFileSync(new URL("./new-movements-2026-12-02.json", import.meta.url), "utf8"));
if (process.env.SIM_NEW) {
  // Insert each where the database's name order would put it.
  for (const m of PENDING) {
    if (rows.some((r) => r.slug === m.slug)) continue;
    const at = rows.findIndex((r) => r.name.localeCompare(m.name) > 0);
    rows.splice(at < 0 ? rows.length : at, 0, m);
  }
}
const pool = rows.map((m) => {
  const { pattern, family, tier } = patternOf(m.slug, m.movement_pattern);
  return {
    name: m.name, slug: m.slug, tip: m.wod_tip ?? "", equipment: m.equipment_category || "bodyweight", tags: m.tags ?? [],
    pattern: m.movement_pattern ?? null, tabata: !!m.tabata_suitable, timed: !!m.timed,
    reps: { beginner: m.beginner_reps, intermediate: m.intermediate_reps, advanced: m.advanced_reps },
    move: { pattern, group: GROUP_OF[pattern], family, tier },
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

// A leg day of 4+ movements may have one squat pair (Rob, Dec 1 2026): two squats next to
// each other, one weighted and one bodyweight or two stances, with a hinge and a lunge,
// side lunge or jump still in the day.
const eqOf = new Map(pool.map((m) => [m.slug, m.equipment]));
const isLegDay = (p) => ["lower-body", "legs-glutes"].includes(p.bodyFocus);
function squatPair(p) {
  const rows = p.w.rows;
  const idx = rows.map((r, i) => (moveOf.get(r.slug).family === "squat" ? i : -1)).filter((i) => i >= 0);
  if (idx.length !== 2) return null;
  const [a, b] = idx.map((i) => ({ slug: rows[i].slug, eq: eqOf.get(rows[i].slug) }));
  return { a, b, i: idx[0], j: idx[1] };
}
const pairDays = plan.filter((p) => squatPair(p));

test(`${DAYS} days: squat pairs only as a real pair, side by side, on bigger leg days`, () => {
  for (const p of pairDays) {
    const { a, b, i, j } = squatPair(p);
    const pats = p.w.rows.map((r) => moveOf.get(r.slug).pattern);
    assert.ok(isLegDay(p) && p.w.rows.length >= 4, `${p.date}: a squat pair on a ${p.bodyFocus} day of ${p.w.rows.length}`);
    assert.ok(squatPairOk(a, b), `${p.date}: ${a.slug} + ${b.slug} are too alike`);
    assert.equal(j, i + 1, `${p.date}: the pair isn't side by side`);
    assert.ok(pats.includes("hinge") && pats.some((x) => ["lunge", "lateral", "plyo"].includes(x)), `${p.date}: lost its hinge or lunge/jump (${pats})`);
  }
  // Dec 1's two weighted squats are not a pair.
  assert.equal(squatPairOk({ slug: "dumbbell-front-squat", eq: "dumbbells" }, { slug: "kb-goblet-squats", eq: "kettlebell" }), false);
  assert.equal(squatPairOk({ slug: "kb-goblet-squats", eq: "kettlebell" }, { slug: "air-squats", eq: "bodyweight" }), true);
  assert.equal(squatPairOk({ slug: "air-squats", eq: "bodyweight" }, { slug: "sumo-squats", eq: "bodyweight" }), true);
  // Occasional: never most of the days that could have one.
  const eligible = plan.filter((p) => isLegDay(p) && p.w.rows.length >= 4).length;
  assert.ok(pairDays.length <= Math.ceil(eligible * 0.45), `${pairDays.length} pairs on ${eligible} eligible days`);
});

test(`${DAYS} days: no repeated family, and no repeated pattern while unused ones were left`, () => {
  for (const p of plan) {
    const moves = p.w.rows.map((r) => moveOf.get(r.slug));
    const pair = squatPair(p) ? 1 : 0;
    const fams = moves.map((m) => m.family);
    assert.equal(new Set(fams).size, fams.length - pair, `${p.date}: two from one family (${fams})`);
    const pats = moves.map((m) => m.pattern);
    if (isLegDay(p)) {
      const legPatterns = ["squat", "lunge", "lateral", "plyo", "hinge", "glutes"];
      const expectDistinct = Math.min(pats.length, legPatterns.length) - pair;
      assert.ok(new Set(pats).size >= expectDistinct, `${p.date}: leg patterns ${pats}`);
      assert.ok(pats.some((x) => ["squat", "lunge", "lateral"].includes(x)) && pats.some((x) => ["hinge", "glutes"].includes(x)), `${p.date}: needs a knee and a hip movement (${pats})`);
    }
  }
});

// Staples first (Rob, Dec 1 2026): at most one less-common or awkward move per workout,
// and awkward ones rare.
const tierOf = (slug) => moveOf.get(slug).tier ?? "staple";
let tierStats = { moves: 0, staples: 0, lessCommon: 0, awkward: 0, withUnusual: 0 };
test(`${DAYS} days: mostly staples, at most one less-common move per workout, awkward ones rare`, () => {
  const over = [];
  for (const p of plan) {
    const tiers = p.w.rows.map((r) => tierOf(r.slug));
    const odd = tiers.filter((t) => t !== "staple").length;
    if (odd > 1) over.push(`${p.date}: ${p.w.rows.map((r) => `${r.slug} (${tierOf(r.slug)})`).join(", ")}`);
    tierStats.moves += tiers.length;
    tierStats.staples += tiers.filter((t) => t === "staple").length;
    tierStats.lessCommon += tiers.filter((t) => t === "less-common").length;
    tierStats.awkward += tiers.filter((t) => t === "awkward").length;
    if (odd) tierStats.withUnusual++;
  }
  assert.deepEqual(over, []);
  assert.ok(tierStats.staples / tierStats.moves >= 0.8, `only ${Math.round((100 * tierStats.staples) / tierStats.moves)}% staples`);
  assert.ok(tierStats.awkward <= Math.ceil(plan.length / 15), `${tierStats.awkward} awkward moves in ${plan.length} days`);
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
  // Not in the database until Rob runs the SQL; the page links only once they are.
  for (const m of PENDING) if (!all.has(m.slug)) all.set(m.slug, m);
  const bad = Object.entries(GEAR_SWAPS)
    .filter(([, s]) => s.slug)
    .filter(([, s]) => { const m = all.get(s.slug); return !m || !NO_GEAR.has(m.equipment_category) || m.name !== MOVES[s.slug]; })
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
  const eligible = plan.filter((p) => isLegDay(p) && p.w.rows.length >= 4).length;
  console.log(`Staples: ${Math.round((100 * tierStats.staples) / tierStats.moves)}% of moves; ${tierStats.withUnusual} of ${plan.length} workouts have one less-common or awkward move (${tierStats.lessCommon} less-common, ${tierStats.awkward} awkward)`);
  console.log(`Squat pairs: ${pairDays.length} of ${eligible} leg days with 4+ movements${pairDays.length ? ` (${pairDays.map((p) => { const { a, b } = squatPair(p); return `${p.date} ${a.slug} + ${b.slug}`; }).join("; ")})` : ""}`);
  for (const p of plan) {
    const line = p.w.rows.map((r) => `${r.slug} (${moveOf.get(r.slug).pattern})`).join(", ");
    if (process.env.VERBOSE || ["lower-body", "legs-glutes"].includes(p.bodyFocus) || p === plan[0])
      console.log(`${p.date} ${p.bodyFocus.padEnd(11)} ${p.format.padEnd(8)} ${line}`);
  }
});
