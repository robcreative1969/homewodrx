// Checks the WOD Builder's picker versions on the real movement list.
// Run: npm run test:builder   (needs the internet and NEXT_PUBLIC_SUPABASE_URL /
// NEXT_PUBLIC_SUPABASE_ANON_KEY from .env.local; ENV_FILE=path/to/.env.local to read them
// from elsewhere). CASES=5000 checks more settings; VERBOSE=1 prints some v2 workouts.
//
// - Links without v (version 1) must give exactly the workouts they gave before the
//   Daily 20 changes: compared with the generator as it was at BASELINE (git).
// - v=2 workouts keep to the chosen gear and focus, mix movement types, have no
//   near-duplicates (bar a real squat pair) and at most one less-common move.
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { register } from "node:module";
import { test } from "node:test";

register(
  "data:text/javascript," +
    encodeURIComponent(`export async function resolve(s, c, next) {
      if (s.startsWith("./") && !/\\.[a-z]+$/.test(s)) return next(s + ".ts", c);
      return next(s, c);
    }`),
);
const { generateWorkout, buildPool, focusPool, squatPairOk, seededRng, emomSafe, NOT_IN_V1, NEEDS_GEAR, BUILDER_MOVES, SANDBAG_MOVES, ALSO_NEEDS, SUPPORT_GEAR } = await import("../src/lib/generator.ts");
const { GROUP_OF, patternOf } = await import("../src/lib/movementPatterns.ts");

const env = { ...process.env };
try {
  for (const line of fs.readFileSync(process.env.ENV_FILE ?? new URL("../.env.local", import.meta.url), "utf8").split("\n")) {
    const m = line.match(/^([A-Z_]+)=(.*)$/);
    if (m && !env[m[1]]) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
} catch {}
const get = async (p) => {
  const r = await fetch(`${env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/${p}`, {
    headers: { apikey: env.NEXT_PUBLIC_SUPABASE_ANON_KEY, Authorization: `Bearer ${env.NEXT_PUBLIC_SUPABASE_ANON_KEY}` },
  });
  if (!r.ok) throw new Error(`${p}: ${r.status}`);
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
const toPool = (m) => {
  const bench = BUILDER_MOVES[m.slug];
  const { pattern, family, tier } = patternOf(m.slug, m.movement_pattern);
  return {
    name: m.name, slug: m.slug, tip: bench?.tip ?? m.wod_tip ?? "", equipment: m.equipment_category || "bodyweight", tags: m.tags ?? [],
    pattern: m.movement_pattern ?? null, tabata: !!m.tabata_suitable, timed: !!m.timed,
    reps: bench?.reps ?? { beginner: m.beginner_reps, intermediate: m.intermediate_reps, advanced: m.advanced_reps },
    move: { pattern, group: GROUP_OF[pattern], family, tier },
  };
};
const pool = rows.map(toPool);
// What the Builder page loads: the same list plus the bench, rack and sandbag moves.
const benchRows = await get(`movements?select=name,slug,equipment_category,tags,movement_pattern,tabata_suitable,timed,wod_tip,beginner_reps,intermediate_reps,advanced_reps&or=(daily_wod_eligible.eq.true,slug.in.(${Object.keys(BUILDER_MOVES).join(",")}))&order=name`);
const builderPool = benchRows.map(toPool);
const bySlug = new Map(builderPool.map((m) => [m.slug, m]));

// A spread of settings people pick, drawn from a fixed seed so every run checks the same ones.
const GEAR = ["pullupbar", "kettlebell", "dumbbells", "barbell", "jumprope", "resistancebands", "box", "rower", "airbike", "medicineball", "slamball", "rings"];
const FOCUS = ["full-body", "upper-body", "lower-body", "core", "push", "pull", "legs-glutes", "cardio"];
const FORMATS = ["any", "amrap", "emom", "fortime", "circuit", "tabata"];
const LEVELS = ["beginner", "intermediate", "advanced"];
const MINUTES = [10, 15, 20, 25, 30, 45];
const pickR = (arr, r) => arr[Math.floor(r() * arr.length)];
const r = seededRng(20261201);
const CASES = Number(process.env.CASES ?? 1500);
const cases = Array.from({ length: CASES }, () => {
  const equipment = ["bodyweight", ...GEAR.filter(() => r() < 0.3)];
  const focus = r() < 0.8 ? [pickR(FOCUS, r)] : [...new Set([pickR(FOCUS, r), pickR(FOCUS, r)])].filter((f) => f !== "full-body");
  return {
    opts: {
      equipment, focus: focus.length ? focus : ["full-body"], format: pickR(FORMATS, r), level: pickR(LEVELS, r),
      minutes: pickR(MINUTES, r), tabataStructure: r() < 0.5 ? "sequential" : "rotating",
    },
    seed: Math.floor(r() * 2_000_000_000) + 1,
  };
});

const BASELINE = process.env.BASELINE ?? "1cf6c5b";
test(`links without v give the same workouts as before (generator at ${BASELINE})`, async (t) => {
  let source;
  try {
    source = execSync(`git show ${BASELINE}:web/src/lib/generator.ts`, { cwd: new URL("..", import.meta.url).pathname, stdio: ["ignore", "pipe", "ignore"] }).toString();
  } catch {
    return t.skip(`git history for ${BASELINE} isn't here`);
  }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "builder-baseline-"));
  const file = path.join(dir, "generator.ts");
  fs.writeFileSync(file, source);
  const old = await import(file);
  // restSeconds (Dec 6 2026) only tells the circuit timer about the rest the workout already
  // had, so it isn't a different workout. Both sides use today's movement list, so this
  // doesn't catch links that change because a movement was added or renamed.
  const same = (w) => JSON.stringify(w && { ...w, restSeconds: undefined });
  const diffs = [];
  for (const { opts, seed } of cases) {
    // The old picker never saw movements added since (NOT_IN_V1).
    const before = same(old.generateWorkout(pool.filter((m) => !NOT_IN_V1.has(m.slug)), opts, seed));
    const now = same(generateWorkout(pool, opts, seed));
    const nowV1 = same(generateWorkout(pool, { ...opts, version: 1 }, seed));
    if (before !== now || before !== nowV1) diffs.push(`${JSON.stringify(opts)} seed ${seed}`);
  }
  fs.rmSync(dir, { recursive: true, force: true });
  assert.deepEqual(diffs.slice(0, 5), [], `${diffs.length} of ${cases.length} old links changed`);
});

const v2 = cases.map(({ opts, seed }) => ({ opts, seed, w: generateWorkout(pool, { ...opts, version: 2 }, seed) }));
const v1 = cases.map(({ opts, seed }) => ({ opts, seed, w: generateWorkout(pool, opts, seed) }));
const moves = (w) => (w?.rows ?? []).map((row) => bySlug.get(row.slug)).filter(Boolean);

/** The list a workout of this format actually picks from (as generateWorkout narrows it). */
/** The v2 pool: chosen gear, focus by movement group (see generateWorkout). */
const v2Pool = (opts) => focusPool(buildPool(pool, opts.equipment, opts.level, ["full-body"]), opts.focus);

function sourcePool(opts, format) {
  const base = v2Pool(opts);
  if (format === "tabata") {
    const suitable = base.filter((m) => m.tabata);
    return suitable.length >= 2 ? suitable : base;
  }
  if (format === "emom") {
    const safe = base.filter((m) => emomSafe(m, opts.level));
    return safe.length >= 3 ? safe : base;
  }
  return base;
}

function squatPairAt(ms) {
  const idx = ms.map((m, i) => (m.move.family === "squat" ? i : -1)).filter((i) => i >= 0);
  if (idx.length !== 2) return null;
  const [a, b] = idx.map((i) => ({ slug: ms[i].slug, eq: ms[i].equipment }));
  return { ok: squatPairOk(a, b) && idx[1] === idx[0] + 1 };
}

// What each single focus may contain on a v2 link, by movement group.
const FOCUS_GROUPS = {
  push: ["push"], pull: ["pull"], "upper-body": ["push", "pull"], core: ["core"],
  "lower-body": ["knee", "hip", "jump", "calves"], "legs-glutes": ["knee", "hip", "jump", "calves"],
};
test("v=2: a focused workout only has movements of that focus (no calf raises on Push)", () => {
  const bad = [];
  for (const [focus, groups] of Object.entries(FOCUS_GROUPS)) {
    for (const eq of [["bodyweight"], ["bodyweight", "kettlebell"], ["bodyweight", "dumbbells", "pullupbar", "resistancebands", "jumprope"]]) {
      // With fewer than 3 moves of that focus for this gear (Pull with no bar or bands has
      // none), the Builder falls back to a general workout, as it always has.
      const base = { equipment: eq, focus: [focus], format: "any", level: "intermediate", minutes: 20 };
      const inFocus = buildPool(pool, eq, "intermediate", ["full-body"]).filter((m) => groups.includes(m.move.group));
      if (inFocus.length < 3) continue;
      for (let seed = 1; seed <= 60; seed++) {
        const opts = { ...base, version: 2 };
        const w = generateWorkout(pool, opts, seed * 7919);
        for (const m of moves(w)) if (!groups.includes(m.move.group)) bad.push(`${focus} (${eq.join("+")}): ${m.slug} [${m.move.group}]`);
      }
    }
  }
  assert.deepEqual([...new Set(bad)].slice(0, 8), [], `${bad.length} movements outside their focus`);
});

test("v=2 keeps to the chosen gear and focus", () => {
  const bad = [];
  for (const { opts, seed, w } of v2) {
    const allowed = new Set(v2Pool(opts).map((m) => m.slug));
    for (const m of moves(w)) if (!allowed.has(m.slug)) bad.push(`${m.slug} with ${JSON.stringify(opts)} seed ${seed}`);
  }
  assert.deepEqual(bad.slice(0, 5), [], `${bad.length} moves outside the chosen gear/focus`);
  // Same success as before: v=2 makes a workout whenever version 1 does.
  const missing = v2.filter((c, i) => !c.w && v1[i].w).length;
  assert.equal(missing, 0);
});

const stats = { v1: { near: 0, odd: 0, moves: 0, staples: 0, n: 0 }, v2: { near: 0, odd: 0, moves: 0, staples: 0, n: 0, pairs: 0 } };
test("v=2: no near-duplicates (bar a real squat pair), at most one less-common move", () => {
  const bad = [];
  for (const [name, list] of [["v1", v1], ["v2", v2]]) {
    const s = stats[name];
    for (const { opts, seed, w } of list) {
      const ms = moves(w);
      if (!ms.length) continue;
      s.n++;
      const pair = squatPairAt(ms);
      const fams = ms.map((m) => m.move.family);
      const repeats = fams.length - new Set(fams).size;
      const tiers = ms.map((m) => m.move.tier ?? "staple");
      const odd = tiers.filter((x) => x !== "staple").length;
      s.moves += ms.length;
      s.staples += tiers.length - odd;
      if (repeats) s.near++;
      if (odd > 1) s.odd++;
      if (name === "v2") {
        if (pair?.ok) s.pairs++;
        // A family can only repeat when the pool has nothing else left to give.
        const source = sourcePool(opts, w.format);
        const families = new Set(source.map((m) => m.move.family)).size;
        const allowedRepeats = (pair?.ok ? 1 : 0) + Math.max(0, ms.length - families);
        if (repeats > allowedRepeats) bad.push(`near-duplicates ${fams} (${JSON.stringify(opts)} seed ${seed})`);
        const staplesLeft = new Set(source.filter((m) => (m.move.tier ?? "staple") === "staple").map((m) => m.move.family)).size;
        if (odd > 1 && staplesLeft >= ms.length) bad.push(`${odd} less-common moves: ${ms.map((m) => m.slug)} (${JSON.stringify(opts)} seed ${seed})`);
        if (pair && !pair.ok) bad.push(`squats that aren't a real pair: ${ms.map((m) => m.slug)}`);
      }
    }
  }
  assert.deepEqual(bad.slice(0, 5), [], `${bad.length} problems`);
});

test("v=2 summary", () => {
  const pct = (a, b) => `${Math.round((100 * a) / Math.max(1, b))}%`;
  for (const k of ["v1", "v2"]) {
    const s = stats[k];
    console.log(`${k}: ${s.n} workouts, near-duplicates in ${pct(s.near, s.n)}, 2+ less-common in ${pct(s.odd, s.n)}, staples ${pct(s.staples, s.moves)} of moves${k === "v2" ? `, squat pairs ${s.pairs}` : ""}`);
  }
  if (process.env.VERBOSE) {
    for (const { opts, w } of v2.slice(0, 12)) if (w) console.log(`${opts.focus.join("+").padEnd(22)} ${w.format.padEnd(8)} ${w.rows.map((x) => x.slug).join(", ")}`);
  }
});

// v=4 (Dec 11 2026): a kettlebell workout always has a kettlebell in it, box moves need the
// box, and gear=… (the collection pages' "Get a new … workout") makes half the moves that gear.
test("v=4: chosen gear always used; gear=… gives at least half; no box moves without a box", () => {
  const bad = [];
  for (const gear of ["kettlebell", "dumbbells", "barbell", "medicineball", "jumprope"]) {
    for (const format of ["any", "amrap", "emom", "fortime", "circuit", "tabata", "stations"]) {
      for (const level of LEVELS) {
        for (const minutes of [10, 20, 30]) {
          for (let i = 1; i <= 15; i++) {
            const seed = i * 104729 + minutes;
            const opts = { equipment: ["bodyweight", gear], focus: ["full-body"], format, level, minutes, version: 4 };
            for (const o of [opts, { ...opts, gear }]) {
              const ms = moves(generateWorkout(pool, o, seed));
              const used = ms.filter((m) => m.equipment === gear).length;
              const tag = `${gear} ${format} ${level} ${minutes} seed ${seed}${o.gear ? " gear" : ""}`;
              if (!used) bad.push(`no ${gear}: ${tag}`);
              // Capped by the gear's families that fit the format: jump rope is one family, and
              // a med ball Tabata has only slams and wall balls.
              const w = generateWorkout(pool, o, seed);
              const fits = sourcePool(o, w.format).filter((m) => m.equipment === gear && (!["tabata", "stations"].includes(w.format) || m.tabata));
              const need = Math.min(Math.ceil(ms.length / 2), new Set(fits.map((m) => m.move.family)).size);
              if (o.gear && used < need) bad.push(`${used}/${ms.length} ${gear}: ${tag}`);
              for (const m of ms) if (NEEDS_GEAR[m.slug]) bad.push(`${m.slug} without a box: ${tag}`);
            }
          }
        }
      }
    }
  }
  assert.deepEqual(bad.slice(0, 8), [], `${bad.length} problems`);
});

// v=5 (Dec 22 2026, after Rob's first Builder workout): a long gear list is what someone owns,
// not a shopping list for one workout, and the reps on loaded and hard moves come down.
const FULL_GYM = ["pullupbar", "kettlebell", "dumbbells", "barbell", "resistancebands", "jumprope", "box", "medicineball", "rings", "slamball", "running", "treadmill", "rower", "airbike"];
test("v=5: a full gym gives 2-3 pieces of gear; four or fewer are all used; reps stay capped", () => {
  const bad = [];
  const eqOf = (m) => NEEDS_GEAR[m.slug] ?? m.equipment;
  const seen = {};
  let withBody = 0, n = 0;
  for (const format of ["amrap", "emom", "fortime", "circuit", "tabata", "stations"]) {
    for (const level of LEVELS) for (const minutes of [10, 20, 30, 45, 60]) for (const focus of ["full-body", "upper-body", "lower-body", "core", "cardio"]) {
      for (let i = 1; i <= 12; i++) {
        const seed = i * 104729 + minutes;
        const opts = { equipment: ["bodyweight", ...FULL_GYM], focus: [focus], format, level, minutes, version: 5 };
        const tag = `${format} ${level} ${minutes} ${focus} seed ${seed}`;
        const w = generateWorkout(builderPool, opts, seed);
        if (!w || w.rows.length < 2) { bad.push(`no workout: ${tag}`); continue; }
        const ms = moves(w);
        const gear = new Set(ms.map(eqOf).filter((e) => e !== "bodyweight"));
        n++;
        if (ms.some((m) => eqOf(m) === "bodyweight")) withBody++;
        for (const g of gear) seen[g] = (seen[g] ?? 0) + 1;
        if (gear.size > (minutes <= 20 ? 2 : 3)) bad.push(`${gear.size} pieces: ${tag}`);
        if (JSON.stringify(w) !== JSON.stringify(generateWorkout(builderPool, opts, seed))) bad.push(`not repeatable: ${tag}`);
        w.rows.forEach((r, k) => {
          const total = r.reps.split("-").reduce((s, x) => s + (Number(x.replace(/ reps$/, "")) || 0), 0);
          const hard = /pull-ups|chin-ups|dips|handstand|toes-to-bar/i.test(r.slug);
          if (["amrap", "circuit", "emom"].includes(format) && hard && total > 10) bad.push(`${r.reps} ${r.slug}: ${tag}`);
          if (format === "fortime" && hard && total > 27) bad.push(`${r.reps} ${r.slug}: ${tag}`);
          if (format === "emom" && /calories/.test(r.slug) && total > 15) bad.push(`${r.reps} ${r.slug}: ${tag}`);
          if (/shuttle|bear-crawl/.test(r.slug) && total > 10) bad.push(`${r.reps} ${r.slug}: ${tag}`);
          if (/^(rowing|1-mile-run)$/.test(r.slug) && /2000m|1 mile/.test(r.reps)) bad.push(`${r.reps} ${r.slug}: ${tag}`);
          if (["amrap", "circuit", "emom"].includes(format) && ["kettlebell", "dumbbells", "barbell"].includes(eqOf(ms[k])) && total > 15) bad.push(`${r.reps} ${r.slug}: ${tag}`);
        });
      }
    }
    for (const four of [["kettlebell"], ["dumbbells", "pullupbar"], ["pullupbar", "kettlebell", "dumbbells", "airbike"]]) for (let i = 1; i <= 25; i++) {
      const ms = moves(generateWorkout(builderPool, { equipment: ["bodyweight", ...four], focus: ["full-body"], format, level: "advanced", minutes: 30, version: 5 }, i * 7919));
      const gear = new Set(ms.map(eqOf));
      const want = Math.min(four.length, ms.length);
      if (four.filter((g) => gear.has(g)).length < want) bad.push(`${[...gear]} of ${four}: ${format} seed ${i * 7919}`);
    }
  }
  console.log(`v5 full gym: ${n} workouts, bodyweight moves in ${Math.round((100 * withBody) / n)}%, gear`, seen);
  assert.deepEqual(bad.slice(0, 10), [], `${bad.length} problems`);
});

test("older links (v=1 to 4) give the same workouts as before v=5", async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "builder-v4-"));
  try {
    for (const f of ["generator", "emomPairs"]) fs.writeFileSync(path.join(dir, `${f}.ts`), execSync(`git show 57a4f79:web/src/lib/${f}.ts`, { cwd: new URL("..", import.meta.url).pathname, stdio: ["ignore", "pipe", "ignore"] }));
  } catch {
    return t.skip("git history isn't here");
  }
  const old = await import(path.join(dir, "generator.ts"));
  let diffs = 0;
  for (const { opts, seed } of cases) for (const version of [1, 2, 3, 4]) {
    if (JSON.stringify(old.generateWorkout(pool, { ...opts, version }, seed)) !== JSON.stringify(generateWorkout(pool, { ...opts, version }, seed))) diffs++;
  }
  fs.rmSync(dir, { recursive: true, force: true });
  assert.equal(diffs, 0);
});

test("bench and squat rack: their moves only with the gear ticked, listed, and never in older links", () => {
  assert.equal(builderPool.length, pool.length + Object.keys(BUILDER_MOVES).length);
  const bad = [];
  const stats = {};
  const lists = {
    gym: [...FULL_GYM, "bench", "rack"], noRack: [...FULL_GYM, "bench"], neither: FULL_GYM,
    "barbell+bench+rack": ["barbell", "bench", "rack"], "dumbbells+bench": ["dumbbells", "bench"], bench: ["bench"], rack: ["rack"],
  };
  for (const [name, gear] of Object.entries(lists)) {
    const s = (stats[name] = { n: 0, bench: 0, rack: 0 });
    for (const format of ["amrap", "emom", "fortime", "circuit", "tabata", "stations"]) for (const level of LEVELS) for (const minutes of [10, 20, 45]) for (const focus of ["full-body", "upper-body", "lower-body"]) for (let i = 1; i <= 8; i++) {
      const seed = i * 104729 + minutes;
      const opts = { equipment: ["bodyweight", ...gear], focus: [focus], format, level, minutes, version: 5 };
      const tag = `${name} ${format} ${level} ${minutes} ${focus} seed ${seed}`;
      const w = generateWorkout(builderPool, opts, seed);
      if (!w) { bad.push(`no workout: ${tag}`); continue; }
      s.n++;
      const ms = moves(w);
      for (const m of ms) for (const g of ALSO_NEEDS[m.slug] ?? []) {
        if (!gear.includes(g)) bad.push(`${m.slug} without ${g}: ${tag}`);
        if (!w.equipment.includes(g)) bad.push(`${g} not listed: ${tag}`);
      }
      for (const g of SUPPORT_GEAR) if (w.equipment.includes(g)) s[g]++;
      if (gear.length > 6 && w.equipment.filter((e) => !SUPPORT_GEAR.includes(e)).length > (minutes <= 20 ? 2 : 3)) bad.push(`too much gear ${w.equipment}: ${tag}`);
      if (/fly|pullover|skull/.test(ms.map((m) => m.slug)) && !["circuit", "emom"].includes(format)) bad.push(`slow move in ${tag}`);
      if (process.env.VERBOSE && i === 1 && minutes === 20 && focus !== "lower-body" && ms.some((m) => ALSO_NEEDS[m.slug])) console.log(tag, "|", w.rows.map((r) => `${r.reps} ${r.slug}`).join(", "));
    }
  }
  for (const { opts, seed } of cases) for (const version of [1, 2, 3, 4]) {
    if (JSON.stringify(generateWorkout(pool, { ...opts, version }, seed)) !== JSON.stringify(generateWorkout(builderPool, { ...opts, version }, seed))) bad.push(`v${version} changed: seed ${seed}`);
  }
  console.log("bench and rack use", stats);
  assert.deepEqual(bad.slice(0, 10), [], `${bad.length} problems`);
});

test("sandbag: its moves only with Sandbag ticked, used when it is, with sane reps", () => {
  const bag = new Set([...Object.keys(SANDBAG_MOVES), "sandbag-carry"]);
  const most = { beginner: 12, intermediate: 12, advanced: 15 };
  const bad = [];
  const seen = {};
  let n = 0, without = 0;
  for (const [name, gear] of Object.entries({ sandbag: ["sandbag"], "sandbag+kb": ["sandbag", "kettlebell"], none: FULL_GYM.filter((g) => g !== "sandbag") })) {
    for (const format of ["amrap", "emom", "fortime", "circuit", "tabata", "stations"]) for (const level of LEVELS) for (const minutes of [10, 20, 45]) for (const focus of ["full-body", "upper-body", "lower-body", "core"]) for (let i = 1; i <= 6; i++) {
      const seed = i * 7919 + minutes;
      const tag = `${name} ${format} ${level} ${minutes} ${focus} seed ${seed}`;
      const w = generateWorkout(builderPool, { equipment: ["bodyweight", ...gear], focus: [focus], format, level, minutes, version: 5 }, seed);
      if (!w) { bad.push(`no workout: ${tag}`); continue; }
      const mine = w.rows.filter((r) => bag.has(r.slug));
      if (name === "none") { if (mine.length) bad.push(`sandbag not ticked: ${tag}`); continue; }
      n++;
      if (!mine.length) without++;
      for (const r of mine) {
        seen[r.slug] = (seen[r.slug] ?? 0) + 1;
        if (level !== "advanced" && r.slug === "sandbag-snatch") bad.push(`snatch: ${tag}`);
        if (/^\d+$/.test(String(r.reps)) && Number(r.reps) > most[level]) bad.push(`${r.reps} ${r.slug}: ${tag}`);
      }
      if (process.env.VERBOSE && i === 1 && minutes === 20) console.log(tag, "|", w.rows.map((r) => `${r.reps} ${r.slug}`).join(", "));
    }
  }
  console.log("sandbag use", { workouts: n, without }, seen);
  assert.deepEqual(bad.slice(0, 10), [], `${bad.length} problems`);
  assert.deepEqual([...bag].filter((s) => !seen[s]), [], "never picked");
});
