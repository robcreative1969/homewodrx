// The one workout generator for the WOD Builder and The Daily 20. The old site had three
// copies (wodbuilder.html, planner.html, js/daily-wod.js); this replaces them. It is pure:
// the same movements, options and seed always give the same workout, so a built workout
// can live in a link.

import { biggerReps, HARD_BODYWEIGHT } from "./emomPairs";

export type Level = "beginner" | "intermediate" | "advanced";
export type Format = "amrap" | "emom" | "fortime" | "circuit" | "tabata" | "stations";
export type Focus = "full-body" | "upper-body" | "lower-body" | "core" | "push" | "pull" | "legs-glutes" | "cardio";

export type PoolMovement = {
  name: string;
  slug: string;
  tip: string;
  equipment: string; // movements.equipment_category
  tags: string[];
  pattern: string | null;
  tabata: boolean;
  timed: boolean;
  reps: { beginner: RepValue; intermediate: RepValue; advanced: RepValue };
  /** From movementPatterns.ts: the kind of movement (squat, lunge, hinge…), its group
   *  (knee, hip, push…) and its family of near-duplicates. Only the Daily 20 uses them. */
  move?: { pattern: string; group: string; family: string; tier?: string };
};
type RepValue = number | string | (number | string)[] | null;

export type GeneratorOptions = {
  equipment: string[];
  focus: Focus[];
  level: Level;
  format: Format | "any";
  minutes: number;
  tabataStructure?: "sequential" | "rotating";
  /** Stations: seconds at each station (30, 45 or 60). */
  stationSeconds?: number;
  /**
   * WOD Builder picker version, carried in the link as v=2 (Rob, Dec 1 2026). 1 (links
   * without v) keeps the original picker, so shared links and History stay the same
   * workouts; 2 uses the Daily 20's in-workout balance: a mix of movement types, no
   * near-duplicates, staples first. The Daily 20 ignores it.
   * 3 (Dec 9 2026): bigger EMOM sets.
   * 4 (Dec 11 2026): every chosen piece of gear is used at least once (v2/v3 could build a
   * kettlebell workout with no kettlebell), box moves need the Plyo Box, and `gear` works.
   * 5 (Dec 22 2026): with five or more pieces of gear ticked, each workout uses two or three
   * of them; lower reps on loaded and hard moves; the Daily 20's programming rules.
   */
  version?: 1 | 2 | 3 | 4 | 5;
  /**
   * v4 Builder links from a gear collection (link: gear=kettlebell): the gear is the point,
   * so at least half the movements, rounded up, use it. Ignored before v4 and by the Daily 20.
   */
  gear?: string;
};

export type GeneratedRow = { movement: string; slug: string; reps: string; tip: string };

export type GeneratedWorkout = {
  title: string;
  format: Format;
  formatLabel: string;
  description: string;
  scoring: string;
  rows: GeneratedRow[];
  /** Rounds for For Time and Circuit workouts. */
  rounds?: number;
  /** Rep ladder shared by every movement in a For Time workout ("21-15-9"). */
  ladder?: number[];
  minutes: number;
  /** Stations: seconds at each station, and rest between rounds. */
  stationSeconds?: number;
  restSeconds?: number;
  equipment: string[];
};

export const FORMAT_LABEL: Record<Format, string> = {
  amrap: "AMRAP",
  emom: "EMOM",
  fortime: "For Time",
  circuit: "Circuit",
  tabata: "Tabata",
  stations: "Stations",
};

/** Station lengths the Builder offers, in seconds (Rob, Dec 2 2026). */
export const STATION_SECONDS = [30, 45, 60] as const;
/** Rest between rounds of a Stations workout. */
export const STATION_REST = 60;

/** Seeded random numbers (a 32-bit LCG, as the old Daily 20 used). */
export function seededRng(seed: number) {
  let s = seed | 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) | 0;
    return (s >>> 0) / 4294967296;
  };
}

const FOCUS_TAGS: Record<Focus, string[] | null> = {
  "full-body": null,
  "upper-body": ["push", "pull"],
  "lower-body": ["lower", "legs-glutes"],
  core: ["core"],
  push: ["push"],
  pull: ["pull"],
  "legs-glutes": ["lower", "legs-glutes"],
  cardio: ["cardio", "full"],
};

type Tagged = PoolMovement & { eq: string };

// Some movements have no rep counts in the database yet. Strength moves get a default
// for the level; distance and carry work without a set amount is left out until it has one.
const DEFAULT_REPS = { beginner: 8, intermediate: 12, advanced: 15 };
const hasReps = (m: PoolMovement) =>
  [m.reps.beginner, m.reps.intermediate, m.reps.advanced].some((r) => r !== null && !(Array.isArray(r) && !r.length));

function withReps(m: PoolMovement): PoolMovement | null {
  if (hasReps(m)) return m;
  if (m.timed || m.pattern === "monostructural" || m.pattern === "carry") return null;
  return { ...m, reps: { ...DEFAULT_REPS } };
}

/** Running moves that work just as well on a treadmill (Rob, 2026-12-02). With Treadmill
 *  picked and Running Space not, these join the pool labelled as treadmill work. */
export const TREADMILL_MOVES = new Set(["200m-run", "400m-run", "800m-run", "1-mile-run", "running", "treadmill-incline-walk"]);
/** Short, leg-driven sprints for leg days with Running Space or Treadmill. */
const LEG_SPRINTS = new Set(["200m-run", "shuttle-run", "hill-sprints", "treadmill-sprint-intervals"]);
/** Too long to be one piece of a built workout (a 5K inside a 20-minute AMRAP; an 8-minute
 *  steady incline walk crowding out the runs and intervals), Dec 2 2026. */
const TOO_LONG = new Set(["5k-run", "treadmill-incline-walk"]);
/** Distance work ("400m", "1 mile") doesn't fit 20 seconds on, 10 off. Runs and rows only:
 *  strength moves named "...row" stay in. */
const isDistance = (m: Tagged) =>
  m.pattern === "monostructural" && (/-run$/.test(m.slug) || /\d\s*(m|mile|miles|k|km)$/i.test(String(firstRep(m, "intermediate") ?? "")));

/** A run or row's distance at this level, as running meters (a row covers about 1.25× the
 *  ground of a run in the same time). 0 for everything else. */
export function runEquivalentMeters(m: { slug: string; pattern: string | null; reps: PoolMovement["reps"] }, level: Level) {
  if (m.pattern !== "monostructural") return 0;
  // The level's own distance first (a beginner's "1 Mile Run" is 800m); a run whose reps
  // hold no distance (the 200m run stored as 1) falls back to the distance in its name.
  const r = m.reps[level] ?? m.reps.beginner;
  const text = String(Array.isArray(r) ? r[0] : r ?? "").trim().toLowerCase();
  const d = text.match(/^(\d+(?:\.\d+)?)\s*(m|mile|miles|k|km)$/);
  if (d) {
    const meters = Number(d[1]) * (d[2].startsWith("mile") ? 1609 : d[2].startsWith("k") ? 1000 : 1);
    return /row/.test(m.slug) ? meters / 1.25 : meters;
  }
  const named = m.slug.match(/^(\d+)(m|-mile|k)-run$/);
  if (!named) return 0;
  return Number(named[1]) * (named[2] === "-mile" ? 1609 : named[2] === "k" ? 1000 : 1);
}

/** The longest single run (in meters) a format and length can hold. Repeated-round formats
 *  (For Time, Circuit) do the distance every round, so they get less. */
export function maxRunMeters(format: Format, minutes: number) {
  if (format === "emom") return 200;
  if (format === "amrap") return minutes <= 10 ? 200 : minutes <= 20 ? 400 : minutes <= 30 ? 800 : 1609;
  if (format === "fortime" || format === "circuit") return minutes <= 10 ? 200 : minutes <= 30 ? 400 : 800;
  return 0; // Tabata: no distance work
}

export function buildPool(movements: PoolMovement[], equipment: string[], level: Level, focus: Focus[]): Tagged[] {
  const want = new Set(equipment.map((e) => (e === "dumbbell" ? "dumbbells" : e)));
  const treadmillOnly = want.has("treadmill") && !want.has("running");
  const onTreadmill = (m: PoolMovement) => treadmillOnly && m.equipment === "running" && TREADMILL_MOVES.has(m.slug);
  let moves: Tagged[] = movements
    .filter((m) => !TOO_LONG.has(m.slug))
    .filter((m) => m.equipment === "bodyweight" || want.has(m.equipment) || onTreadmill(m))
    .map(withReps)
    .filter((m): m is PoolMovement => m !== null)
    .map((m) => ({ ...m, eq: onTreadmill(m) ? "treadmill" : m.equipment }));
  moves = moves.filter((m) => !/muscle.up/i.test(m.name));
  if (level === "beginner") moves = moves.filter((m) => !/(snatch|toes.to.bar|double under|turkish)/i.test(m.name));
  if (level === "intermediate") moves = moves.filter((m) => !/(snatch|toes.to.bar|double under)/i.test(m.name));

  if (!focus.includes("full-body")) {
    const tags = new Set(focus.flatMap((f) => FOCUS_TAGS[f] ?? []));
    if (tags.size) {
      const filtered = moves.filter((m) => m.tags.some((t) => tags.has(t)));
      if (filtered.length >= 3) moves = filtered;
    }
  }
  return moves;
}

const PATTERN_BUCKET: Record<string, string> = {
  squat: "lower",
  hinge: "lower",
  push: "push",
  press: "push",
  pull: "pull",
  core: "core",
  fullbody: "full",
  gymnastics: "full",
  olympic: "full",
  carry: "full",
  monostructural: "full",
};

function bucketOf(m: Tagged) {
  if (m.pattern && PATTERN_BUCKET[m.pattern]) return PATTERN_BUCKET[m.pattern];
  for (const t of ["full", "lower", "push", "pull", "core"]) if (m.tags.includes(t)) return t;
  return "other";
}

function firstRep(m: Tagged, level: Level) {
  const r = m.reps[level] ?? m.reps.beginner;
  return Array.isArray(r) ? r[0] : r;
}

/** Distance, time or calories rather than a rep count. */
function isEffort(m: Tagged) {
  if (m.timed) return true;
  return typeof firstRep(m, "beginner") === "string";
}

/** Fits inside one EMOM minute. */
export function emomSafe(m: Tagged, level: Level) {
  if (!isEffort(m)) return true;
  const v = String(firstRep(m, level) ?? "");
  if (/mile|km/i.test(v) || /\d+\s*min/.test(v)) return false;
  const meters = v.match(/^(\d+)\s*m$/);
  if (meters && Number(meters[1]) > 200) return false;
  const cal = v.match(/(\d+)\s*cal/);
  if (cal && Number(cal[1]) > 20) return false;
  return true;
}

function repsFor(m: Tagged, level: Level, rng: () => number) {
  const r = m.reps[level] ?? m.reps.beginner;
  if (Array.isArray(r)) return String(r.length > 1 && rng() > 0.5 ? r[1] : r[0]);
  return String(r ?? "");
}

/** Spreads picks across leg, push, pull, core and full-body work, then makes sure every
 *  chosen piece of equipment gets used at least once. */
function oldBalancedPick(pool: Tagged[], count: number, rng: () => number) {
  const buckets: Record<string, Tagged[]> = { lower: [], push: [], pull: [], core: [], full: [], other: [] };
  for (const m of pool) buckets[bucketOf(m)].push(m);
  const order =
    count >= 5 ? ["lower", "push", "pull", "core", "full"]
    : count === 4 ? ["lower", "push", "pull", "core"]
    : count === 3 ? ["lower", "push", "core"]
    : ["lower", "push"];
  const result: Tagged[] = [];
  for (const cat of order) {
    const bucket = buckets[cat];
    if (bucket.length) result.push(bucket.splice(Math.floor(rng() * bucket.length), 1)[0]);
  }
  while (result.length < count) {
    const rest = Object.values(buckets).flat().filter((m) => !result.includes(m));
    if (!rest.length) break;
    result.push(rest[Math.floor(rng() * rest.length)]);
  }
  const equipmentTypes = [...new Set(pool.filter((m) => m.eq !== "bodyweight").map((m) => m.eq))];
  for (const eq of equipmentTypes) {
    if (result.some((m) => m.eq === eq)) continue;
    const candidates = pool.filter((m) => m.eq === eq && !result.includes(m));
    if (!candidates.length) continue;
    const calories = candidates.filter((m) => String(firstRep(m, "beginner") ?? "").includes("cal"));
    const choices = calories.length ? calories : candidates;
    const pick = choices[Math.floor(rng() * choices.length)];
    let swap = result.findIndex((m) => m.eq === "bodyweight" && m.tags.some((t) => pick.tags.includes(t)));
    if (swap === -1) swap = result.findIndex((m) => m.eq === "bodyweight");
    if (swap === -1) swap = result.length - 1;
    if (swap >= 0) result[swap] = pick;
  }
  return result;
}

// ── Variety (The Daily 20) ───────────────────────────────────────────────────
// The Daily 20 passes the last few days' movements. A workout then spreads across
// movement groups and patterns (a leg day gets a squat, a hinge, a lunge or side lunge,
// a jump…, not two squats), never repeats yesterday's movements, and avoids
// near-duplicates of yesterday's (the same family) and anything from the last few days.

export type RecentDay = { slugs: string[]; families: string[] };
/** Most recent first: [yesterday, the day before, …]. */
export type Variety = { recent: RecentDay[] };

type FocusPlan = { merge?: Record<string, string>; weights: Record<string, number> };
const LEGS = { knee: "legs", hip: "legs", jump: "legs", calves: "legs" };
const FOCUS_PLAN: Record<Focus, FocusPlan> = {
  "full-body": { merge: LEGS, weights: { legs: 1.25, push: 1, pull: 1, core: 1, total: 1, engine: 0.5 } },
  "upper-body": { weights: { push: 1, pull: 1 } },
  "lower-body": { weights: { knee: 1, hip: 1, jump: 0.5, calves: 0.25 } },
  "legs-glutes": { weights: { knee: 1, hip: 1.25, jump: 0.5, calves: 0.25 } },
  core: { weights: { core: 1 } },
  push: { weights: { push: 1 } },
  pull: { weights: { pull: 1 } },
  cardio: { merge: LEGS, weights: { engine: 1, total: 1, legs: 0.5, core: 0.5 } },
};

function planFor(focus: Focus[]): FocusPlan {
  if (focus.length === 1) return FOCUS_PLAN[focus[0]];
  const weights: Record<string, number> = {};
  for (const f of focus) for (const [g, w] of Object.entries(FOCUS_PLAN[f].weights)) weights[g] = Math.max(weights[g] ?? 0, w);
  return focus.includes("full-body") || focus.includes("cardio") ? { merge: LEGS, weights: FOCUS_PLAN["full-body"].weights } : { weights };
}

const groupIn = (m: Tagged, plan: FocusPlan) => {
  const g = m.move?.group ?? bucketOf(m);
  return plan.merge?.[g] ?? g;
};

/** The pool for a varied workout: movements whose group the focus uses. A conditioning
 *  day keeps to movements tagged cardio or full body, plus runs, rows, ropes and jumps. */
export function focusPool(pool: Tagged[], focus: Focus[]) {
  const plan = planFor(focus);
  const cardioOnly = focus.length === 1 && focus[0] === "cardio";
  const inFocus = pool.filter(
    (m) =>
      plan.weights[groupIn(m, plan)] > 0 &&
      (!cardioOnly || m.tags.includes("cardio") || m.tags.includes("full") || ["engine", "jump"].includes(m.move?.group ?? "")),
  );
  return inFocus.length >= 3 ? inFocus : pool;
}

// What picking a movement costs against variety. Hard costs bend only when nothing else
// is left: a family twice in one workout, yesterday's movement, a near-duplicate of
// yesterday's. Soft costs (used two or three days ago) give way to pattern balance:
// a leg day takes a lunge from three days ago over a second squat.
// Staples first (Rob, Dec 1 2026): a second less-common or awkward move in one workout is
// a hard cost; within a pattern a staple beats a less-common move, and an awkward one
// only wins when the staples were all used in the last few days.
const HARD = { familyInWorkout: 60, yesterday: 100, yesterdayFamily: 12, secondUnusual: 40, twoDaysAgo: 30 };
const SOFT = { recentSlug: 10, recentFamily: 2, lessCommon: 3, awkward: 9 };
const unusual = (m: Tagged) => (m.move?.tier ?? "staple") !== "staple";
/** How often a workout leans toward one less-common move ("a bit of spice") instead of all staples. */
export const SPICE_CHANCE = 0.5;
const STEPS = [0, 12, 60, 100, Infinity];

function varietyCost(m: Tagged, picked: Tagged[], variety: Variety, spice: boolean) {
  const family = m.move?.family ?? m.slug;
  let hard = 0;
  let soft = 0;
  if (picked.some((p) => (p.move?.family ?? p.slug) === family)) hard += HARD.familyInWorkout;
  if (unusual(m) && picked.some(unusual)) hard += HARD.secondUnusual;
  // A spiced workout prefers one less-common move; the second is blocked above.
  if (m.move?.tier === "less-common") soft += spice ? -SOFT.lessCommon : SOFT.lessCommon;
  if (m.move?.tier === "awkward") soft += SOFT.awkward;
  variety.recent.forEach((day, i) => {
    if (day.slugs.includes(m.slug)) {
      if (i === 0) hard += HARD.yesterday;
      // Two days ago is a hard cost too: kettlebell swings came back after one day off
      // (Rob, Dec 3 2026). Three days ago stays soft.
      else if (i === 1) hard += HARD.twoDaysAgo;
      else soft += SOFT.recentSlug;
    } else if (day.families.includes(family)) {
      if (i === 0) hard += HARD.yesterdayFamily;
      else soft += SOFT.recentFamily;
    }
  });
  return { hard, soft };
}

const ACCESSORY = new Set(["curl", "raise", "calves"]);

/** Slow, technical moves that eat the clock in a race against time (4 Turkish get-ups in an
 *  AMRAP, Dec 3 2026). The Daily 20 uses them only in an EMOM, where each gets its minute. */
export const SLOW_SKILL = new Set(["kb-turkish-get-up"]);
/** Light activation work: fine in a circuit or as a warm-up, too light to be one of three
 *  movements in an advanced 30-20-10 (60 fire hydrants). */
export const LIGHT_MOVES = new Set(["donkey-kicks", "fire-hydrants", "toe-touches", "frog-pumps", "clamshells"]);

/** Held for time (a plank, "20s"), not counted in reps. */
function heldForTime(m: Tagged) {
  if (m.timed) return true;
  return (["beginner", "intermediate", "advanced"] as Level[]).some((l) => /^\d+\s*s(ec)?$/i.test(String(firstRep(m, l) ?? "").trim()));
}

/**
 * Whether a movement belongs in a Daily 20 of this format:
 * - Turkish get-ups only in an EMOM.
 * - For Time ladders are rep counts: no carries, holds or timed intervals inside a 30-20-10,
 *   and no light activation moves.
 * - AMRAPs don't take carries ("4 KB Farmer Carry" reads as four steps).
 */
export function dailyFits(m: Tagged, format: Format) {
  if (SLOW_SKILL.has(m.slug) && format !== "emom") return false;
  const carry = (m.move?.pattern ?? m.pattern) === "carry";
  if (format === "fortime") return !carry && !heldForTime(m) && !LIGHT_MOVES.has(m.slug);
  if (format === "amrap") return !carry;
  return true;
}

function pickRandom<T>(arr: T[], rng: () => number) {
  return arr[Math.floor(rng() * arr.length)];
}

/** Picks `count` movements: groups in proportion to the focus, then the least-used pattern
 *  in the group, then the freshest movement of that pattern, preferring new equipment. */
function variedPick(pool: Tagged[], count: number, rng: () => number, focus: Focus[], variety: Variety, pairRng: () => number, spice: boolean) {
  const plan = planFor(focus);
  const result: Tagged[] = [];
  const groupUses: Record<string, number> = {};
  const patternUses: Record<string, number> = {};
  const patternOf = (m: Tagged) => m.move?.pattern ?? m.pattern ?? "other";
  while (result.length < count) {
    const left = pool.filter((m) => !result.includes(m));
    if (!left.length) break;
    const costs = new Map(left.map((m) => [m, varietyCost(m, result, variety, spice)]));
    const limit = STEPS.find((s) => left.some((m) => costs.get(m)!.hard <= s))!;
    const open = left.filter((m) => costs.get(m)!.hard <= limit);

    // Group: the one furthest behind its share (fewest uses for its weight).
    // Groups that still have a fresh family come first (an upper-body day with only a
    // pull-up bar takes another push before a second pull-up).
    const allGroups = [...new Set(open.map((m) => groupIn(m, plan)))];
    const freshGroups = allGroups.filter((g) => open.some((m) => groupIn(m, plan) === g && costs.get(m)!.hard < HARD.familyInWorkout));
    const groups = freshGroups.length ? freshGroups : allGroups;
    const share = (g: string) => ((groupUses[g] ?? 0) + 1) / (plan.weights[g] || 0.1);
    const bestShare = Math.min(...groups.map(share));
    const group = pickRandom(groups.filter((g) => share(g) === bestShare).sort(), rng);

    // Pattern: the least used so far in this workout. Small add-ons (curls, raises, calf
    // raises) count as used once already, so the main patterns come first.
    const inGroup = open.filter((m) => groupIn(m, plan) === group);
    const patterns = [...new Set(inGroup.map(patternOf))];
    const uses = (p: string) => (patternUses[p] ?? 0) + (ACCESSORY.has(p) ? 1 : 0);
    const offers = (p: string, ok: (m: Tagged) => boolean) => inGroup.some((m) => patternOf(m) === p && ok(m));
    const notDup = (m: Tagged) => costs.get(m)!.hard < HARD.familyInWorkout;
    // Only patterns that still have a fresh family, unless none do: a used pattern with
    // something new beats a near-duplicate from an unused one.
    const freshPatterns = patterns.filter((p) => offers(p, notDup));
    const candidates = freshPatterns.length ? freshPatterns : patterns;
    const fewest = Math.min(...candidates.map(uses));
    const leastUsed = candidates.filter((p) => uses(p) === fewest);
    // Among those, patterns with a staple to offer that isn't a near-duplicate (so a
    // full-body day's "whole body" slot isn't a muscle-up just because the pattern came up).
    const withStaple = leastUsed.filter((p) => offers(p, (m) => !unusual(m) && notDup(m)));
    const pattern = pickRandom((withStaple.length ? withStaple : leastUsed).sort(), rng);

    // Movement: the freshest, then gear not used yet.
    const choices = inGroup.filter((m) => patternOf(m) === pattern);
    const total = (m: Tagged) => costs.get(m)!.hard + costs.get(m)!.soft;
    const cheapest = Math.min(...choices.map(total));
    let finalists = choices.filter((m) => total(m) === cheapest);
    const newGear = finalists.filter((m) => m.eq !== "bodyweight" && !result.some((r) => r.eq === m.eq));
    if (newGear.length && rng() < 0.6) finalists = newGear;
    const pick = pickRandom(finalists, rng);

    result.push(pick);
    groupUses[group] = (groupUses[group] ?? 0) + 1;
    patternUses[pattern] = (patternUses[pattern] ?? 0) + 1;
  }
  return withSquatPair(result, pool, focus, variety, pairRng);
}

// ── Squat pairs (Rob, Dec 1 2026) ────────────────────────────────────────────
// Now and then a leg day of 4+ movements gets a second squat, but only as a deliberate
// pair done back to back: weighted with bodyweight (KB goblet squat + air squats), or
// two stances (regular + sumo). Never two near-identical squats, and the day keeps its
// hinge and a lunge, side lunge or jump.

/** How often an eligible leg day gets a pair. */
export const SQUAT_PAIR_CHANCE = 0.3;
const SQUAT_FAMILY = "squat";
/** Wide-stance squats; every other squat counts as regular stance. */
export const SUMO_STANCE = new Set(["sumo-squats"]);
const PAIR_FOCUS = new Set<Focus>(["lower-body", "legs-glutes"]);
const KEEP_ONE_OF = ["lunge", "lateral", "plyo"];

const isSquat = (m: { slug: string; move?: { family: string } }) => m.move?.family === SQUAT_FAMILY;

/** Two squats that make a real pair: one weighted and one bodyweight, or different stances. */
export function squatPairOk(a: { slug: string; eq: string }, b: { slug: string; eq: string }) {
  if (a.slug === b.slug) return false;
  return (a.eq === "bodyweight") !== (b.eq === "bodyweight") || SUMO_STANCE.has(a.slug) !== SUMO_STANCE.has(b.slug);
}

function withSquatPair(result: Tagged[], pool: Tagged[], focus: Focus[], variety: Variety, pairRng: () => number) {
  if (result.length < 4 || focus.length !== 1 || !PAIR_FOCUS.has(focus[0])) return result;
  if (pairRng() >= SQUAT_PAIR_CHANCE) return result;
  const squats = result.filter(isSquat);
  if (squats.length !== 1) return result;
  const first = squats[0];
  // A squat yesterday already makes today's squat a near-repeat; don't add another.
  if (variety.recent[0]?.families.includes(SQUAT_FAMILY)) return result;

  const yesterday = variety.recent[0]?.slugs ?? [];
  const recently = (m: Tagged) => variety.recent.some((d) => d.slugs.includes(m.slug));
  const partners = pool.filter(
    (m) => isSquat(m) && !result.includes(m) && !yesterday.includes(m.slug) && squatPairOk(first, m) && !(unusual(m) && result.some(unusual)),
  );
  const fresh = partners.filter((m) => !recently(m));
  const choices = (fresh.length ? fresh : partners).sort((a, b) => a.slug.localeCompare(b.slug));
  if (!choices.length) return result;
  const partner = choices[Math.floor(pairRng() * choices.length)];

  // Give up a movement the day can spare: it must keep a hinge and a lunge, side lunge
  // or jump. Glute and calf work goes first, then the last one picked.
  const patternOf = (m: Tagged) => m.move?.pattern ?? "";
  const spare = result.filter((m) => {
    if (m === first) return false;
    const rest = result.filter((r) => r !== m).map(patternOf);
    return rest.includes("hinge") && rest.some((p) => KEEP_ONE_OF.includes(p));
  });
  if (!spare.length) return result;
  const minor = spare.filter((m) => ["glutes", "calves"].includes(patternOf(m)));
  const drop = (minor.length ? minor : spare)[(minor.length ? minor : spare).length - 1];

  const out = result.filter((m) => m !== drop);
  out.splice(out.indexOf(first) + 1, 0, partner);
  return out;
}

/**
 * Movements added to the library after the original picker. Old Builder links (no v) and
 * Daily 20s before VARIETY_START never use them, so those workouts stay as they were
 * (a new movement in the list would shift every pick after it).
 */
export const NOT_IN_V1 = new Set(["table-rows", "doorframe-rows", "prone-y-t-raises"]);

/**
 * Movements stored as bodyweight that need a piece of gear (Dec 11 2026: box step-overs
 * turned up in kettlebell workouts with no box picked). v4 Builder links treat them as that
 * gear; older links and the Daily 20 keep the list as it was, so their workouts stay the same.
 */
export const NEEDS_GEAR: Record<string, string> = { "box-step-overs": "box", "box-jump-step-down": "box" };

/**
 * v4: makes sure every chosen piece of gear is in the workout (as many as there are
 * movements), and with `focusGear` that at least half the movements use it. Each swap takes
 * out a bodyweight move (or a second move of some other gear) and puts in the gear move that
 * fits best: not a near-duplicate, same movement group as the one it replaces, a pattern the
 * workout doesn't have yet, a staple, and right for the format.
 */
function withChosenGear(picked: Tagged[], from: Tagged[], format: Format, plan: FocusPlan, focusGear: string | undefined, rng: () => number) {
  const out = [...picked];
  const patternOf = (m: Tagged) => m.move?.pattern ?? m.pattern ?? "other";
  const familyOf = (m: Tagged) => m.move?.family ?? m.slug;
  const eqCount = (eq: string) => out.filter((m) => m.eq === eq).length;
  const need = focusGear ? Math.ceil(out.length / 2) : 0;

  /** The best swap that puts a move of `eq` in, or null. `spare` says which slots may go. */
  const bestSwap = (eq: string, spare: (m: Tagged, i: number) => boolean) => {
    const options = from.filter((m) => m.eq === eq && !out.includes(m));
    let best: { at: number; add: Tagged; score: number }[] = [];
    let bestScore = Infinity;
    out.forEach((gone, at) => {
      if (!spare(gone, at)) return;
      const rest = out.filter((_, i) => i !== at);
      for (const add of options) {
        let score = 0;
        if (rest.some((m) => familyOf(m) === familyOf(add))) score += 100;
        if (groupIn(add, plan) !== groupIn(gone, plan)) score += 4;
        if (rest.some((m) => patternOf(m) === patternOf(add))) score += 3;
        if (unusual(add)) score += rest.some(unusual) ? 20 : 1;
        if (!dailyFits(add, format)) score += 6;
        // A bodyweight move goes before a second move of other gear.
        if (gone.eq !== "bodyweight") score += 2;
        if (score < bestScore) { bestScore = score; best = []; }
        if (score === bestScore) best.push({ at, add, score });
      }
    });
    return best.length ? pickRandom(best, rng) : null;
  };

  // Every chosen piece of gear once, the focus gear first.
  const gears = [...new Set(from.map((m) => m.eq).filter((e) => e !== "bodyweight"))].sort((a, b) => Number(b === focusGear) - Number(a === focusGear));
  for (const eq of gears) {
    if (eqCount(eq) > 0) continue;
    // Take out bodyweight work, or a second move of some gear (never the focus gear's share).
    const swap = bestSwap(eq, (m) => m.eq === "bodyweight" || (eqCount(m.eq) > 1 && (m.eq !== focusGear || eqCount(m.eq) > need)));
    if (swap && swap.score < 100) out[swap.at] = swap.add;
  }
  // The focus gear up to half the movements, rounded up.
  while (focusGear && eqCount(focusGear) < need) {
    const swap = bestSwap(focusGear, (m) => m.eq !== focusGear && (m.eq === "bodyweight" || eqCount(m.eq) > 1));
    if (!swap || swap.score >= 100) break;
    out[swap.at] = swap.add;
  }
  return out;
}

// ── Bench and squat rack (Rob, Dec 22 2026; v5 links only) ──────────────────
// They hold no workout of their own: they open up moves done with the barbell, the dumbbells
// or no other gear. So they never count toward "two or three pieces" for one workout.

export const SUPPORT_GEAR = ["bench", "rack"];
/** What a movement needs besides its own gear. */
export const ALSO_NEEDS: Record<string, string[]> = {
  "back-squat": ["rack"],
  "bench-press": ["bench", "rack"],
  "close-grip-bench-press": ["bench", "rack"],
  "barbell-hip-thrust": ["bench"],
  "db-bench-press": ["bench"],
  "db-chest-fly": ["bench"],
  "db-pullover": ["bench"],
  "db-skull-crusher": ["bench"],
  "bulgarian-split-squats": ["bench"],
  "dragon-flag": ["bench"],
  "reverse-hypers": ["bench"],
};
const STAY_SAFE = "Set the safety bars just below your chest, or have a spotter.";
/** Library movements only the Builder uses, and only from v5 on: the Daily 20 never needs a bench. */
export const BENCH_MOVES: Record<string, { reps: PoolMovement["reps"]; tip?: string }> = {
  "bench-press": { reps: { beginner: 6, intermediate: 8, advanced: 10 }, tip: STAY_SAFE },
  "close-grip-bench-press": { reps: { beginner: 6, intermediate: 8, advanced: 10 }, tip: `Hands shoulder-width, elbows tucked. ${STAY_SAFE}` },
  "db-bench-press": { reps: { beginner: 8, intermediate: 10, advanced: 12 } },
  "db-chest-fly": { reps: { beginner: 8, intermediate: 10, advanced: 12 } },
  "db-pullover": { reps: { beginner: 8, intermediate: 10, advanced: 12 } },
  "db-skull-crusher": { reps: { beginner: 8, intermediate: 10, advanced: 12 } },
  "bulgarian-split-squats": { reps: { beginner: 8, intermediate: 12, advanced: 16 }, tip: "Back foot on the bench. Do half the reps on each leg." },
};
/** The sandbag moves, for the Builder's Sandbag choice (Rob, Dec 24 2026). The Daily 20 keeps only the carry. */
export const SANDBAG_MOVES: typeof BENCH_MOVES = {
  "over-the-shoulder-sandbag-cleans": { reps: { beginner: 4, intermediate: 6, advanced: 8 }, tip: "Lift it to your lap, drive your hips, send it over. Switch shoulders each rep." },
  "sandbag-bear-hug-squat": { reps: { beginner: 8, intermediate: 10, advanced: 12 } },
  "sandbag-bent-over-row": { reps: { beginner: 8, intermediate: 10, advanced: 12 } },
  "sandbag-clean": { reps: { beginner: 6, intermediate: 8, advanced: 10 } },
  "sandbag-clean-to-press": { reps: { beginner: 5, intermediate: 8, advanced: 10 } },
  "sandbag-front-load-reverse-lunge": { reps: { beginner: 8, intermediate: 10, advanced: 12 }, tip: "Bag high, step back, stand tall. Switch legs each rep." },
  "sandbag-front-squat": { reps: { beginner: 8, intermediate: 10, advanced: 12 } },
  "sandbag-get-up": { reps: { beginner: 2, intermediate: 4, advanced: 6 }, tip: "Do half the reps with the bag on each shoulder." },
  "sandbag-plank-pull-through": { reps: { beginner: 8, intermediate: 10, advanced: 14 }, tip: "Hips still, drag it across. Switch arms each rep." },
  "sandbag-rotational-chop": { reps: { beginner: 8, intermediate: 12, advanced: 14 }, tip: "High to low, hips turn. Do half the reps on each side." },
  "sandbag-rotational-lunge": { reps: { beginner: 8, intermediate: 10, advanced: 12 }, tip: "Step back, turn to the front knee. Switch legs each rep." },
  "sandbag-shouldering": { reps: { beginner: 4, intermediate: 6, advanced: 8 }, tip: "Lap it, drive the hips, shoulder it. Switch shoulders each rep." },
  "sandbag-shouldering-squat": { reps: { beginner: 8, intermediate: 10, advanced: 12 }, tip: "Stay level. Do half the reps with the bag on each shoulder." },
  "sandbag-shoveling": { reps: { beginner: 8, intermediate: 12, advanced: 14 }, tip: "Scoop, drive, turn. Do half the reps on each side." },
  "sandbag-side-to-side-deadlift": { reps: { beginner: 8, intermediate: 12, advanced: 14 } },
  "sandbag-snatch": { reps: { beginner: 4, intermediate: 6, advanced: 8 } },
  "sandbag-thruster": { reps: { beginner: 6, intermediate: 8, advanced: 10 } },
  // Counted in 20m trips, like the other carries.
  "sandbag-zercher-carry": { reps: { beginner: [3, 4], intermediate: [4, 5], advanced: [5, 6] }, tip: "Bag in the elbows, stand tall (sets of 20m)" },
};
/** Every library movement that only v5 Builder links use. */
export const BUILDER_MOVES = { ...BENCH_MOVES, ...SANDBAG_MOVES };
/** Slow, controlled work: fine in a circuit or an EMOM, not in a race. */
const NOT_FOR_SPEED = new Set(["db-chest-fly", "db-pullover", "db-skull-crusher"]);

// ── v5: gear for one workout, and saner reps (Rob, Dec 22 2026) ─────────────
// "The builder actually chose too much for me and some of the movements and reps seemed a
// little too much": with 14 pieces ticked, v4 used a different one for every movement.

/** Up to this many ticked pieces are all used. More than that is a list of what someone owns. */
export const USE_ALL_GEAR = 4;
const CARDIO_GEAR = new Set(["running", "treadmill", "rower", "airbike", "jumprope"]);
const COMMON_GEAR = new Set(["kettlebell", "dumbbells", "barbell", "pullupbar"]);
/** Only one of each: they do the same job. */
const SAME_JOB = [["medicineball", "slamball"], ["rings", "trx"], ["running", "treadmill"]];

/** Two or three of the ticked pieces for one workout. `usable` has the ones with a move that fits it. */
function gearForToday(equipment: string[], usable: Set<string>, focus: Focus[], minutes: number, focusGear: string | undefined, rng: () => number) {
  const owned = [...new Set(equipment.map((e) => (e === "dumbbell" ? "dumbbells" : e)))].filter((e) => e !== "bodyweight" && !SUPPORT_GEAR.includes(e));
  if (owned.length <= USE_ALL_GEAR) return equipment;
  const count = minutes <= 20 ? 2 : 3;
  const picked: string[] = focusGear && usable.has(focusGear) ? [focusGear] : [];
  const open = (cardio: boolean) =>
    owned.filter((e) => usable.has(e) && !picked.includes(e) && CARDIO_GEAR.has(e) === cardio && !SAME_JOB.some((j) => j.includes(e) && j.some((x) => picked.includes(x))));
  const add = (from: string[]) => {
    // Everyday gear comes up more often than the rest.
    const e = pickRandom(from.flatMap((x) => (COMMON_GEAR.has(x) ? [x, x] : [x])), rng);
    if (e) picked.push(e);
  };
  const conditioning = focus.includes("cardio");
  const cardioWanted = conditioning ? count - 1 : minutes > 20 || rng() < 0.6 ? 1 : 0;
  for (let i = 0; i < cardioWanted && picked.length < count; i++) add(open(true));
  while (picked.length < count && open(false).length) add(open(false));
  while (conditioning && picked.length < count && open(true).length) add(open(true));
  return picked.length ? ["bodyweight", ...picked] : equipment;
}

/** How often a workout that could use the ticked bench or rack is made to. Left alone they
 *  came up in under a quarter of barbell workouts, which made ticking them feel pointless. */
const USE_SUPPORT = 0.6;

/** Swaps in one bench or rack move for a move of the same kind, if none was picked. */
function withSupportGear(picked: Tagged[], from: Tagged[], plan: FocusPlan, keepGear: boolean, rng: () => number) {
  if (picked.some((m) => ALSO_NEEDS[m.slug]) || rng() >= USE_SUPPORT) return picked;
  const family = (m: Tagged) => m.move?.family ?? m.slug;
  const swaps: { at: number; add: Tagged }[] = [];
  for (const add of from) {
    if (!ALSO_NEEDS[add.slug] || unusual(add)) continue;
    picked.forEach((gone, at) => {
      const rest = picked.filter((_, i) => i !== at);
      if (groupIn(gone, plan) !== groupIn(add, plan) || rest.some((m) => family(m) === family(add))) return;
      // With a short gear list every piece is used, so don't take out the only move of one.
      if (keepGear && gone.eq !== "bodyweight" && gone.eq !== add.eq && !rest.some((m) => m.eq === gone.eq)) return;
      swaps.push({ at, add });
    });
  }
  if (!swaps.length) return picked;
  const { at, add } = pickRandom(swaps, rng);
  return picked.map((m, i) => (i === at ? add : m));
}

/** Pull-ups, dips, handstand work and the like, plus a few the EMOM list doesn't cover. */
const isHard = (m: Tagged) => HARD_BODYWEIGHT.test(m.name) || /nordic|toes-to-bar|dragon-flag|skin-the-cat|wall-walk/.test(m.slug);
const WEIGHTS = new Set(["kettlebell", "dumbbells", "medicineball", "slamball", "mace", "sandbag"]);

/** Most reps in one set: [beginner, intermediate, advanced]. Jump rope isn't capped. */
function mostReps(m: Tagged, level: Level): number {
  if (m.eq === "jumprope") return Infinity;
  const i = level === "beginner" ? 0 : level === "intermediate" ? 1 : 2;
  if (isHard(m)) return [5, 8, 10][i];
  if (m.eq === "barbell") return [8, 10, 12][i];
  if (WEIGHTS.has(m.eq)) return [12, 12, 15][i];
  if (m.move?.group === "engine") return 30;
  return 20;
}

/** Lengths or trips, not quick reps: the same amount every round, and no bigger EMOM set. */
const TRIPS = new Set(["shuttle-run", "bear-crawls"]);
/** Heavy or slow moves the library gives small sets (cleans, jerks, inchworms): they get the shorter ladder too. */
function smallSets(m: Tagged, level: Level) {
  const r = m.reps[level] ?? m.reps.beginner;
  const top = Math.max(...(Array.isArray(r) ? r : [r]).map(Number));
  return top <= (level === "beginner" ? 6 : level === "intermediate" ? 8 : 10);
}
/** Calories that fit in one EMOM minute with rest left over. */
const EMOM_CALORIES: Record<Level, number> = { beginner: 8, intermediate: 12, advanced: 15 };
/** No single run longer than this, or row of the same time, inside a v5 workout. */
const MAX_RUN_V5 = 800;

function capReps(m: Tagged, level: Level, reps: string) {
  const n = reps.match(/^(\d+)(\s*reps)?$/);
  return n && !m.timed ? `${Math.min(Number(n[1]), mostReps(m, level))}${n[2] ?? ""}` : reps;
}

const LADDERS_V5: Record<Level, number[]> = { beginner: [12, 9, 6], intermediate: [15, 12, 9], advanced: [21, 15, 9] };
const HARD_LADDERS: Record<Level, number[]> = { beginner: [6, 4, 2], intermediate: [9, 6, 3], advanced: [12, 9, 6] };

const LADDERS: Record<Level, number[]> = { beginner: [15, 12, 9], intermediate: [21, 15, 9], advanced: [30, 20, 10] };

/**
 * `variety` (The Daily 20 only) turns on pattern balance and the recent-days rules.
 * A WOD Builder link with version 2 gets the same in-workout balance with no recent days;
 * older Builder links (version 1) keep the original picker and so the same workouts.
 */
export function generateWorkout(movements: PoolMovement[], asked: GeneratorOptions, seed: number, variety?: Variety): GeneratedWorkout | null {
  let opts = asked;
  // Only v5 Builder links know the bench, rack and sandbag moves; in any other list they'd shift the picks.
  if (variety || (opts.version ?? 1) < 5) movements = movements.filter((m) => !BUILDER_MOVES[m.slug]);
  const rng = seededRng(seed);
  // Its own random numbers, so squat pairs leave the rest of each day's picks alone.
  // (The seed is scrambled first: dates a week apart have close seeds.)
  const pairRng = seededRng(Math.imul(seed ^ 0x5bd1e995, 0x9e3779b1) >>> 0);
  const spice = seededRng(Math.imul(seed ^ 0x27d4eb2f, 0x85ebca6b) >>> 0)() < SPICE_CHANCE;
  const focus: Focus[] = opts.focus.length ? opts.focus : ["full-body"];
  // The Daily 20 and v2 Builder links choose by focus from the code-side pattern file, which
  // covers every movement; the database tags miss many (calf raises have none, so an old
  // Builder link could put them in a Push workout). v1 links keep the tag pool as it was.
  const byPattern = !!variety || (opts.version ?? 1) >= 2;
  // Builder links from v=4 on: chosen gear always used, box moves need the box, `gear` focus.
  const gearRules = !variety && (opts.version ?? 1) >= 4;
  let library = gearRules ? movements.map((m) => (NEEDS_GEAR[m.slug] ? { ...m, equipment: NEEDS_GEAR[m.slug] } : m)) : movements;
  const focusGear = gearRules && opts.gear ? (opts.gear === "dumbbell" ? "dumbbells" : opts.gear) : undefined;
  const v5 = !variety && (opts.version ?? 1) >= 5;
  const formats: Format[] = opts.format === "any" ? ["amrap", "emom", "fortime", "circuit"] : [opts.format];
  // The workout's first random number, as it always was.
  const format = formats[Math.floor(rng() * formats.length)];
  const minutes = opts.minutes;
  const maxRun = v5 ? Math.min(MAX_RUN_V5, maxRunMeters(format, minutes)) : maxRunMeters(format, minutes);
  const fitsFormat = (m: Tagged) =>
    runEquivalentMeters(m, opts.level) <= maxRun &&
    ((format !== "tabata" && format !== "stations") || (m.tabata && !isDistance(m))) &&
    (format !== "emom" || emomSafe(m, opts.level));
  if (v5) {
    const have = new Set(opts.equipment);
    library = library.filter((m) => (ALSO_NEEDS[m.slug] ?? []).every((g) => have.has(g)) && !(NOT_FOR_SPEED.has(m.slug) && format !== "circuit" && format !== "emom"));
    const all = buildPool(library, opts.equipment, opts.level, ["full-body"]);
    const legs = focus.some((f) => f === "lower-body" || f === "legs-glutes");
    const usable = [...focusPool(all, focus), ...(legs ? all.filter((m) => LEG_SPRINTS.has(m.slug)) : [])].filter((m) => fitsFormat(m) && dailyFits(m, format));
    const gearSeed = seededRng(Math.imul(seed ^ 0x52dce729, 0x38495ab5) >>> 0);
    const equipment = gearForToday(opts.equipment, new Set(usable.map((m) => m.eq)), focus, minutes, focusGear, gearSeed);
    const enough = focusPool(buildPool(library, equipment, opts.level, ["full-body"]), focus).filter((m) => fitsFormat(m) && dailyFits(m, format)).length >= 5;
    if (enough) opts = { ...opts, equipment };
    // From a long list, one workout sets up at the bench or at the rack, not both.
    if (enough && equipment !== asked.equipment && have.has("bench") && have.has("rack")) {
      const atBench = gearSeed() < 0.5;
      library = library.filter((m) => !ALSO_NEEDS[m.slug] || ALSO_NEEDS[m.slug].includes("bench") === atBench);
    }
  }
  const basePool = byPattern
    ? focusPool(buildPool(library, opts.equipment, opts.level, ["full-body"]), focus)
    : buildPool(library.filter((m) => !NOT_IN_V1.has(m.slug)), opts.equipment, opts.level, focus);
  if (basePool.length < 2) return null;
  const balance: Variety | null = variety ?? ((opts.version ?? 1) >= 2 ? { recent: [] } : null);
  // Full Body Builder workouts with cardio gear ticked (treadmill, running space, rower, air
  // bike, jump rope) use it once (Rob, Dec 2 2026): at half weight the engine group never
  // made a 4-5 movement Full Body day. Builder v2 only; the Daily 20 is left as it is.
  const gearRng = seededRng(Math.imul(seed ^ 0x3c6ef372, 0x2545f491) >>> 0);
  const fullBodyBuilder = !variety && (opts.version ?? 1) >= 2 && focus.includes("full-body");
  const isGearEngine = (m: Tagged) => m.move?.group === "engine" && m.eq !== "bodyweight";
  // Leg days with Running Space or Treadmill ticked get one sprint (Rob, Dec 2 2026: hill
  // sprints belong on leg day; the rower is as much upper body, so it stays out).
  const legBuilder = !variety && (opts.version ?? 1) >= 2 && !focus.includes("full-body") && focus.some((f) => f === "lower-body" || f === "legs-glutes");
  const gearPool = legBuilder ? buildPool(library, opts.equipment, opts.level, ["full-body"]) : [];
  const withCardioGear = (picked: Tagged[], from: Tagged[]) => {
    if (picked.length < 3) return picked;
    if (fullBodyBuilder && !picked.some(isGearEngine)) {
      const options = from.filter((m) => isGearEngine(m) && !picked.includes(m));
      if (!options.length) return picked;
      const staples = options.filter((m) => !unusual(m));
      const add = pickRandom(staples.length ? staples : options, gearRng);
      // Swap out the last pick that isn't leg work (the day keeps its squat or hinge).
      let at = picked.length - 1;
      while (at > 0 && groupIn(picked[at], planFor(focus)) === "legs") at--;
      return picked.map((m, i) => (i === at ? add : m));
    }
    if (legBuilder && !picked.some((m) => LEG_SPRINTS.has(m.slug))) {
      const options = gearPool.filter((m) => LEG_SPRINTS.has(m.slug) && fitsFormat(m));
      if (!options.length) return picked;
      const add = pickRandom(options, gearRng);
      // Replace a calf raise, then a jump, then the last pick: the squat and hinge stay.
      const g = (m: Tagged) => m.move?.group;
      let at = picked.findIndex((m) => g(m) === "calves");
      if (at === -1) at = picked.findIndex((m) => g(m) === "jump");
      if (at === -1) at = picked.length - 1;
      return picked.map((m, i) => (i === at ? add : m));
    }
    return picked;
  };
  // Its own random numbers, so the picks before it match v3's.
  const chosenGearRng = seededRng(Math.imul(seed ^ 0x1b873593, 0xcc9e2d51) >>> 0);
  const supportRng = seededRng(Math.imul(seed ^ 0x6a09e667, 0xbb67ae85) >>> 0);
  const balancedPick = (from: Tagged[], count: number, r: () => number) => {
    if (!balance) return oldBalancedPick(from, count, r);
    const picked = withCardioGear(variedPick(from, count, r, focus, balance, pairRng, spice), from);
    if (!gearRules) return picked;
    const geared = withChosenGear(picked, from, format, planFor(focus), focusGear, chosenGearRng);
    return v5 ? withSupportGear(geared, from, planFor(focus), opts.equipment === asked.equipment || !!focusGear, supportRng) : geared;
  };
  // Runs and rows sized to the workout (Rob, Dec 2 2026): no mile inside a 20-minute AMRAP.
  // v2 and the Daily 20 only; older links keep their workouts. Falls back if it leaves too few.
  const sized = basePool.filter((m) => runEquivalentMeters(m, opts.level) <= maxRun);
  const sizedPool = byPattern && sized.length >= 2 ? sized : basePool;
  // The Daily 20's programming rules (Rob, Dec 3 2026: "poor programming promoted each day
  // is a bad look"). The Daily 20 and v5 Builder links; older links keep their workouts.
  const programmed = variety || v5 ? sizedPool.filter((m) => dailyFits(m, format)) : sizedPool;
  const pool = programmed.length >= 3 ? programmed : sizedPool;
  // Timed holds stored as plain seconds (side plank 35) read as reps; the Daily 20 and v2
  // Builder links show them as "35s" (older links keep their text).
  const shown = (m: Tagged, reps: string) => (byPattern && m.timed && /^\d+$/.test(reps) ? `${reps}s` : reps);
  const row = (m: Tagged, reps: string): GeneratedRow => ({ movement: m.name, slug: m.slug, reps: shown(m, reps), tip: m.tip });
  const setReps = (m: Tagged) => (v5 ? capReps(m, opts.level, repsFor(m, opts.level, rng)) : repsFor(m, opts.level, rng));
  const usedEquipment = (picked: Tagged[]) => [...new Set(picked.flatMap((m) => [m.eq, ...(v5 ? ALSO_NEEDS[m.slug] ?? [] : [])]).filter((e) => e !== "bodyweight"))];

  if (format === "emom") {
    // Builder links from v=3 on: bigger sets, so a minute isn't mostly rest (Rob, Dec 9 2026).
    // The Daily 20 sizes its own EMOM sets (daily.ts), so it's left alone here.
    const bigSets = !variety && (opts.version ?? 1) >= 3;
    const safe = pool.filter((m) => emomSafe(m, opts.level));
    const picked = balancedPick(safe.length >= 3 ? safe : pool, Math.min(4, Math.max(2, Math.floor(minutes / 4))), rng);
    return {
      title: `${minutes}-Minute EMOM`,
      format,
      formatLabel: FORMAT_LABEL[format],
      description: bigSets
        ? `Every minute on the minute for ${minutes} minutes, one movement a minute. The sets are big on purpose: aim to finish with 15 to 20 seconds to spare, then rest until the next minute.`
        : `Every minute on the minute for ${minutes} minutes. Start the work at the top of each minute and rest for whatever is left. The movements take turns, one per minute.`,
      scoring: "Note whether you finish each minute's work before the next one starts. If you keep missing, cut the reps.",
      rows: picked.map((m) => {
        const r = row(m, isEffort(m) ? repsFor(m, opts.level, rng) : `${repsFor(m, opts.level, rng)} reps`);
        if (!bigSets) return r;
        if (v5 && TRIPS.has(m.slug)) return r;
        if (v5 && /calories/.test(m.slug)) return { ...r, reps: `${EMOM_CALORIES[opts.level]} reps` };
        const reps = biggerReps(r).reps;
        return { ...r, reps: v5 ? capReps(m, opts.level, reps) : reps };
      }),
      minutes,
      equipment: usedEquipment(picked),
    };
  }

  if (format === "fortime") {
    // v5: lower reps, so longer workouts get more movements instead.
    const picked = balancedPick(pool, !v5 || minutes <= 10 ? 3 : minutes <= 20 ? 4 : 5, rng);
    if (picked.every(isEffort)) {
      return {
        title: "Cardio Chipper",
        format,
        formatLabel: FORMAT_LABEL[format],
        description: "Get through all the work as fast as you can, one piece after another.",
        scoring: "Your score is your finish time.",
        rows: picked.map((m) => row(m, repsFor(m, opts.level, rng))),
        rounds: 1,
        minutes,
        equipment: usedEquipment(picked),
      };
    }
    const ladder = (v5 ? LADDERS_V5 : LADDERS)[opts.level];
    const repsIn = (m: Tagged) =>
      isEffort(m) || (v5 && (m.eq === "jumprope" || TRIPS.has(m.slug))) ? repsFor(m, opts.level, rng) : (v5 && (isHard(m) || smallSets(m, opts.level)) ? HARD_LADDERS[opts.level] : ladder).join("-");
    return {
      title: `${ladder.join("-")} For Time`,
      format,
      formatLabel: FORMAT_LABEL[format],
      description: v5
        ? `Three rounds, as fast as you can: ${ladder[0]} reps of each movement, then ${ladder[1]}, then ${ladder[2]}, unless a movement lists its own amount.`
        : `Do every movement for ${ladder[0]} reps, then ${ladder[1]}, then ${ladder[2]}, as fast as you can. Distance and calorie work stays the same each round.`,
      scoring: "Your score is your finish time.",
      rows: picked.map((m) => row(m, repsIn(m))),
      rounds: ladder.length,
      ladder,
      minutes,
      equipment: usedEquipment(picked),
    };
  }

  if (format === "circuit") {
    const count = minutes <= 15 ? 4 : minutes <= 30 ? 5 : 6;
    const rounds = minutes <= 15 ? 3 : minutes <= 30 ? 4 : 5;
    const picked = balancedPick(pool, count, rng);
    return {
      title: `${rounds}-Round Circuit`,
      format,
      formatLabel: FORMAT_LABEL[format],
      description: `Do all ${count} movements back to back, then rest 60 seconds. ${rounds} rounds.`,
      scoring: "Your score is your total time.",
      rows: picked.map((m) => row(m, setReps(m))),
      rounds,
      // The 60 seconds between rounds, so the timer can count it (Rob, Dec 6). No rng: workouts stay the same.
      restSeconds: 60,
      minutes,
      equipment: usedEquipment(picked),
    };
  }

  if (format === "stations") {
    // Fight Gone Bad style: a set time at each station for max reps, then the next one;
    // a minute's rest between rounds. Score is total reps (Rob, Dec 2 2026).
    const seconds = (STATION_SECONDS as readonly number[]).includes(opts.stationSeconds ?? 0) ? opts.stationSeconds! : 60;
    const suitable = pool.filter((m) => m.tabata && !isDistance(m));
    const usePool = suitable.length >= 3 ? suitable : pool;
    const count = minutes <= 10 ? 4 : 5;
    const picked = balancedPick(usePool, count, rng);
    const perRound = picked.length * seconds;
    const rounds = Math.max(1, Math.floor((minutes * 60 + STATION_REST) / (perRound + STATION_REST)));
    const total = Math.round((rounds * perRound + (rounds - 1) * STATION_REST) / 60);
    const len = seconds === 60 ? "1 minute" : `${seconds} seconds`;
    return {
      title: `${rounds}-Round Stations`,
      format,
      formatLabel: FORMAT_LABEL[format],
      description: `${len} at each station for as many reps as you can, then straight to the next. Rest 1 minute after the last station. ${rounds} ${rounds === 1 ? "round" : "rounds"}.`,
      scoring: "Your score is your total reps across every station and round.",
      rows: picked.map((m) => row(m, /cal/i.test(String(firstRep(m, opts.level) ?? "")) ? "Max cal" : "Max reps")),
      rounds,
      minutes: total,
      stationSeconds: seconds,
      restSeconds: STATION_REST,
      equipment: usedEquipment(picked),
    };
  }

  if (format === "tabata") {
    const structure = opts.tabataStructure ?? "sequential";
    // Older (v1) links keep their workouts, so the distance rule is for v2 and the Daily 20.
    const suitable = pool.filter((m) => m.tabata && !(byPattern && isDistance(m)));
    const usePool = suitable.length >= 2 ? suitable : pool;
    // Each movement is 8 rounds of 20 seconds on, 10 off (4 minutes); sequential adds a minute's rest between movements.
    const count = structure === "sequential"
      ? Math.max(2, Math.min(5, Math.round(minutes / 5)))
      : Math.max(2, Math.min(6, Math.round(minutes / 4)));
    const picked = balancedPick(usePool, count, rng);
    const total = structure === "sequential" ? count * 4 + (count - 1) : count * 4;
    return {
      title: `${total}-Minute ${structure === "rotating" ? "Rotating " : ""}Tabata`,
      format,
      formatLabel: FORMAT_LABEL[format],
      description: structure === "sequential"
        ? "8 rounds of 20 seconds of work and 10 seconds of rest for each movement, then a minute's rest before the next one."
        : `Rotate through all ${count} movements, 20 seconds of work and 10 of rest each, for 8 full rotations.`,
      scoring: structure === "sequential"
        ? "For each movement, your score is your lowest round of reps. Add them up for your total."
        : "Count your total reps for each movement.",
      rows: picked.map((m) => row(m, "8 × 20 sec on, 10 off")),
      minutes: total,
      equipment: usedEquipment(picked),
    };
  }

  const count = minutes <= 15 ? 3 : minutes <= 25 ? 4 : 5;
  const picked = balancedPick(pool, count, rng);
  return {
    title: `${minutes}-Minute AMRAP`,
    format: "amrap",
    formatLabel: FORMAT_LABEL.amrap,
    description: `As many rounds as possible in ${minutes} minutes. Pick a pace you can hold from start to finish.`,
    scoring: "Your score is your rounds plus extra reps, for example 8 rounds + 12 reps.",
    rows: picked.map((m) => row(m, setReps(m))),
    minutes,
    equipment: usedEquipment(picked),
  };
}
