// What each movement trains, finer than movements.movement_pattern, so The Daily 20 can
// spread a workout across squat, lunge, hinge, jump and so on, and keep near-duplicates
// (banded deadlift one day, kettlebell deadlift the next) apart.
//
//   pattern: the kind of movement. Each pattern belongs to one group (GROUP_OF below).
//   family:  movements close enough that two in a row feel like the same thing.
//
// A movement missing here falls back to its database movement_pattern and its own slug
// as family; `npm run test:daily20` lists any that are missing.

export type Pattern =
  // legs
  | "squat" | "lunge" | "lateral" | "plyo" | "hinge" | "glutes" | "calves"
  // upper body
  | "push-h" | "push-v" | "dip" | "raise" | "pull-h" | "pull-v" | "curl"
  // core
  | "flex" | "brace" | "oblique"
  // whole body
  | "total" | "burpee" | "slam" | "carry" | "crawl" | "gymnastics"
  // engine
  | "run" | "row" | "bike" | "rope" | "engine";

export type Group = "knee" | "hip" | "jump" | "calves" | "push" | "pull" | "core" | "total" | "engine";

export const GROUP_OF: Record<Pattern, Group> = {
  squat: "knee", lunge: "knee", lateral: "knee",
  hinge: "hip", glutes: "hip",
  plyo: "jump",
  calves: "calves",
  "push-h": "push", "push-v": "push", dip: "push", raise: "push",
  "pull-h": "pull", "pull-v": "pull", curl: "pull",
  flex: "core", brace: "core", oblique: "core",
  total: "total", burpee: "total", slam: "total", carry: "total", crawl: "total", gymnastics: "total",
  run: "engine", row: "engine", bike: "engine", rope: "engine", engine: "engine",
};

const P = (pattern: Pattern, family: string) => ({ pattern, family });

export const MOVEMENT_PATTERNS: Record<string, { pattern: Pattern; family: string }> = {
  // Runs, rows, bikes, ropes
  "1-mile-run": P("run", "run"),
  "200m-run": P("run", "run"),
  "400m-run": P("run", "run"),
  "800m-run": P("run", "run"),
  "5k-run": P("run", "run"),
  "shuttle-run": P("run", "shuttle-run"),
  "treadmill-incline-walk": P("run", "incline-walk"),
  // Same family as the runs: one run or the intervals per workout, not both.
  "treadmill-sprint-intervals": P("run", "run"),
  "hill-sprints": P("run", "run"),
  "1000m-row": P("row", "row-erg"),
  "500m-row": P("row", "row-erg"),
  "row-for-calories": P("row", "row-erg"),
  rowing: P("row", "row-erg"),
  "air-bike-calories": P("bike", "air-bike"),
  "air-bike-intervals": P("bike", "air-bike"),
  "double-unders": P("rope", "jump-rope"),
  "single-unders": P("rope", "jump-rope"),
  "jump-rope-intervals": P("rope", "jump-rope"),
  "high-knees": P("engine", "high-knees"),
  "battle-ropes": P("engine", "battle-ropes"),
  "sled-push": P("engine", "sled"),

  // Squats
  "air-squats": P("squat", "squat"),
  "banded-squats": P("squat", "squat"),
  "back-squat": P("squat", "squat"),
  "front-squats": P("squat", "squat"),
  "zercher-squat": P("squat", "squat"),
  "db-goblet-squat": P("squat", "squat"),
  "kb-goblet-squats": P("squat", "squat"),
  "dumbbell-front-squat": P("squat", "squat"),
  "slam-ball-squat": P("squat", "squat"),
  "sumo-squats": P("squat", "squat"),
  "sissy-squats": P("squat", "sissy-squat"),

  // Lunges and single-leg work
  "walking-lunges": P("lunge", "lunge"),
  "db-lunges": P("lunge", "lunge"),
  "bulgarian-split-squats": P("lunge", "split-squat"),
  "barbell-lunge": P("lunge", "lunge"),
  "step-ups": P("lunge", "step-up"),
  "db-step-ups": P("lunge", "step-up"),
  "box-step-overs": P("lunge", "step-up"),

  // Side to side
  "lateral-lunges": P("lateral", "lateral-lunge"),
  "curtsy-lunges": P("lateral", "curtsy-lunge"),

  // Jumps
  "jump-squats": P("plyo", "jump-squat"),
  "broad-jumps": P("plyo", "broad-jump"),
  "box-jumps": P("plyo", "box-jump"),
  "box-jump-over": P("plyo", "box-jump"),
  "box-jump-step-down": P("plyo", "box-jump"),

  // Hinges and hamstrings
  "banded-deadlift": P("hinge", "deadlift"),
  "db-deadlift": P("hinge", "deadlift"),
  "kb-deadlift": P("hinge", "deadlift"),
  deadlifts: P("hinge", "deadlift"),
  "romanian-deadlift": P("hinge", "deadlift"),
  "romanian-deadlift-bodyweight": P("hinge", "deadlift"),
  "db-romanian-deadlift": P("hinge", "deadlift"),
  "kb-single-leg-deadlift": P("hinge", "deadlift"),
  "kettlebell-swings": P("hinge", "swing"),
  // Same family as the American swing, so a day never has both (Rob, Dec 8 2026).
  "russian-kettlebell-swings": P("hinge", "swing"),
  "kb-sumo-deadlift-high-pull": P("hinge", "high-pull"),
  "barbell-good-morning": P("hinge", "good-morning"),
  "nordic-hamstring-curls": P("hinge", "nordic-curl"),

  // Glutes
  "glute-bridges": P("glutes", "bridge"),
  "single-leg-glute-bridge": P("glutes", "bridge"),
  "frog-pumps": P("glutes", "bridge"),
  "hip-thrusts": P("glutes", "hip-thrust"),
  "banded-hip-thrusts": P("glutes", "hip-thrust"),
  "barbell-hip-thrust": P("glutes", "hip-thrust"),
  "donkey-kicks": P("glutes", "glute-kick"),
  "fire-hydrants": P("glutes", "glute-kick"),
  "reverse-hypers": P("glutes", "reverse-hyper"),

  // Calves
  "calf-raises": P("calves", "calf-raise"),

  // Pushing
  "push-ups": P("push-h", "push-up"),
  "archer-push-ups": P("push-h", "push-up"),
  "clapping-push-ups": P("push-h", "push-up"),
  "deficit-push-ups": P("push-h", "push-up"),
  "hindu-push-ups": P("push-h", "push-up"),
  "pseudo-planche-push-ups": P("push-h", "push-up"),
  "ring-push-ups": P("push-h", "push-up"),
  "staggered-push-ups": P("push-h", "push-up"),
  "tyson-push-ups": P("push-h", "push-up"),
  "banded-chest-press": P("push-h", "chest-press"),
  "bench-press": P("push-h", "chest-press"),
  "close-grip-bench-press": P("push-h", "chest-press"),
  "db-bench-press": P("push-h", "chest-press"),
  "db-chest-fly": P("push-h", "chest-fly"),
  "db-skull-crusher": P("push-h", "triceps-extension"),
  "db-floor-press": P("push-h", "chest-press"),
  "overhead-press": P("push-v", "overhead-press"),
  "shoulder-to-overhead": P("push-v", "overhead-press"),
  "db-shoulder-press": P("push-v", "overhead-press"),
  "db-arnold-press": P("push-v", "overhead-press"),
  "db-push-press": P("push-v", "overhead-press"),
  "kb-overhead-press": P("push-v", "overhead-press"),
  "kb-push-press": P("push-v", "overhead-press"),
  "elevated-pike-push-ups": P("push-v", "pike-push-up"),
  "handstand-hold": P("push-v", "handstand"),
  "wall-walk": P("push-v", "handstand"),
  "bar-dips": P("dip", "dip"),
  "tricep-dips": P("dip", "dip"),
  "db-front-raises": P("raise", "raise"),
  "db-lateral-raises": P("raise", "raise"),

  // Pulling
  "banded-rows": P("pull-h", "row"),
  "db-bent-over-row": P("pull-h", "row"),
  "kb-rows": P("pull-h", "row"),
  "db-pullover": P("pull-v", "pullover"),
  "db-renegade-row": P("pull-h", "renegade-row"),
  "banded-face-pulls": P("pull-h", "face-pull"),
  "banded-pull-aparts": P("pull-h", "pull-apart"),
  "table-rows": P("pull-h", "table-row"),
  "doorframe-rows": P("pull-h", "doorframe-row"),
  "prone-y-t-raises": P("pull-h", "y-t-raise"),
  "pull-ups": P("pull-v", "pull-up"),
  "chin-ups": P("pull-v", "pull-up"),
  "negative-pull-ups": P("pull-v", "pull-up"),
  "legless-rope-climb": P("pull-v", "rope-climb"),
  "db-bicep-curls": P("curl", "curl"),

  // Core
  "sit-ups": P("flex", "sit-up"),
  "v-ups": P("flex", "v-up"),
  "toe-touches": P("flex", "crunch"),
  "hollow-rocks": P("flex", "hollow"),
  "hanging-knee-raises": P("flex", "knee-raise"),
  "toes-to-bar": P("flex", "knee-raise"),
  "dragon-flag": P("flex", "dragon-flag"),
  "plank-hold": P("brace", "plank"),
  "hollow-holds": P("brace", "hollow"),
  "ab-wheel-rollout": P("brace", "rollout"),
  "mountain-climbers": P("brace", "mountain-climber"),
  "l-sit": P("brace", "l-sit"),
  "superman-hold": P("brace", "superman"),
  "side-plank": P("oblique", "side-plank"),
  "windshield-wipers": P("oblique", "wipers"),
  "floor-wipers": P("oblique", "wipers"),
  "rotational-ball-slams": P("oblique", "slam"),
  "kb-windmill": P("oblique", "windmill"),

  // Whole body
  thrusters: P("total", "thruster"),
  "db-thrusters": P("total", "thruster"),
  "kb-thruster": P("total", "thruster"),
  "wall-balls": P("total", "wall-ball"),
  "db-clean": P("total", "clean"),
  "db-clean-and-press": P("total", "clean"),
  "dumbbell-hang-clean-and-jerk": P("total", "clean"),
  "kb-clean": P("total", "clean"),
  "clean-pull": P("total", "clean"),
  "hang-squat-clean": P("total", "clean"),
  "medicine-ball-clean": P("total", "clean"),
  "slam-ball-clean": P("total", "clean"),
  "slam-ball-over-the-shoulder": P("total", "over-the-shoulder"),
  "db-snatch": P("total", "snatch"),
  "kb-snatch": P("total", "snatch"),
  "snatch-balance": P("total", "snatch"),
  "split-jerk": P("total", "jerk"),
  "kb-turkish-get-up": P("total", "get-up"),
  burpees: P("burpee", "burpee"),
  "burpee-box-jump-over": P("burpee", "burpee"),
  "lateral-burpee-over-dumbbell": P("burpee", "burpee"),
  "tuck-jump-burpees": P("burpee", "burpee"),
  "ball-slams": P("slam", "slam"),
  "medicine-ball-slam": P("slam", "slam"),
  "overhead-slam": P("slam", "slam"),
  "farmers-carry": P("carry", "carry"),
  "db-farmer-carry": P("carry", "carry"),
  "kb-farmer-carry": P("carry", "carry"),
  "sandbag-carry": P("carry", "carry"),
  "bear-hug-ball-carry": P("carry", "carry"),
  "bear-crawls": P("crawl", "crawl"),
  inchworms: P("crawl", "inchworm"),
  "bar-muscle-up": P("gymnastics", "muscle-up"),
  "skin-the-cat": P("gymnastics", "skin-the-cat"),
  // Sandbag (WOD Builder only, except the carry).
  "over-the-shoulder-sandbag-cleans": P("total", "clean"),
  "sandbag-clean": P("total", "clean"),
  "sandbag-clean-to-press": P("total", "clean"),
  "sandbag-shouldering": P("total", "clean"),
  "sandbag-snatch": P("total", "snatch"),
  "sandbag-thruster": P("total", "thruster"),
  "sandbag-get-up": P("total", "get-up"),
  "sandbag-zercher-carry": P("carry", "carry"),
  "sandbag-bear-hug-squat": P("squat", "squat"),
  "sandbag-front-squat": P("squat", "squat"),
  "sandbag-shouldering-squat": P("squat", "squat"),
  "sandbag-front-load-reverse-lunge": P("lunge", "lunge"),
  "sandbag-rotational-lunge": P("lunge", "lunge"),
  "sandbag-side-to-side-deadlift": P("hinge", "deadlift"),
  "sandbag-bent-over-row": P("pull-h", "row"),
  "sandbag-plank-pull-through": P("brace", "plank-pull-through"),
  "sandbag-rotational-chop": P("oblique", "side-swing"),
  "sandbag-shoveling": P("oblique", "side-swing"),
  // Mace / Steel Club. The 360 and the shield cast share a family: both circle the head.
  "mace-swing": P("hinge", "swing"),
  "mace-360": P("pull-v", "mace-circle"),
  "mace-shield-cast": P("push-v", "mace-circle"),
  "mace-front-squat": P("squat", "squat"),
  "mace-squat-to-press": P("total", "thruster"),
  "mace-lunge-and-chop": P("lunge", "lunge"),
  "mace-bent-over-row": P("pull-h", "row"),
  "mace-side-swing": P("oblique", "side-swing"),
  // TRX (suspension trainer): each its own family, except where a TRX move is the same
  // thing as a floor move (plank, side plank, mountain climbers).
  "trx-rows": P("pull-h", "row"),
  "trx-face-pulls": P("pull-h", "face-pull"),
  "trx-y-fly": P("pull-h", "y-t-raise"),
  "trx-biceps-curls": P("curl", "curl"),
  "trx-chest-press": P("push-h", "trx-chest-press"),
  "trx-atomic-push-ups": P("push-h", "trx-atomic-push-up"),
  "trx-triceps-extensions": P("push-h", "triceps-extension"),
  "trx-squats": P("squat", "squat"),
  "trx-single-leg-squats": P("squat", "single-leg-squat"),
  "trx-jump-squats": P("plyo", "jump-squat"),
  "trx-suspended-lunges": P("lunge", "split-squat"),
  "trx-hamstring-curls": P("hinge", "hamstring-curl"),
  "trx-hip-press": P("glutes", "bridge"),
  "trx-knee-tucks": P("flex", "knee-tuck"),
  "trx-pikes": P("flex", "pike"),
  "trx-plank": P("brace", "plank"),
  "trx-mountain-climbers": P("brace", "mountain-climber"),
  "trx-side-plank": P("oblique", "side-plank"),
  "trx-push-ups": P("push-h", "push-up"),
  "trx-chest-fly": P("push-h", "chest-fly"),
  "trx-t-fly": P("pull-h", "y-t-raise"),
  "trx-power-pull": P("pull-h", "power-pull"),
  "trx-lateral-lunge": P("lateral", "lateral-lunge"),
  "trx-sprinter-start": P("lunge", "sprinter-start"),
  "trx-squat-row": P("total", "squat-row"),
  "trx-fallout": P("brace", "rollout"),
  "trx-body-saw": P("brace", "body-saw"),
  "trx-oblique-crunch": P("oblique", "knee-tuck"),
  "trx-i-raise": P("pull-h", "y-t-raise"),
  "trx-high-row": P("pull-h", "row"),
  "trx-hip-hinge": P("hinge", "deadlift"),
  "trx-hamstring-runner": P("hinge", "hamstring-curl"),
  "trx-crossing-balance-lunge": P("lunge", "curtsy-lunge"),
  "trx-calf-raise": P("calves", "calf-raise"),
  "trx-side-plank-hip-drops": P("oblique", "side-plank"),
  "trx-burpee": P("burpee", "burpee"),
};

const FALLBACK: Record<string, Pattern> = {
  squat: "squat",
  hinge: "hinge",
  push: "push-h",
  press: "push-v",
  pull: "pull-h",
  core: "brace",
  fullbody: "total",
  gymnastics: "gymnastics",
  olympic: "total",
  carry: "carry",
  monostructural: "engine",
};

// ── Staples and less-common moves (Rob, Dec 1 2026) ──────────────────────────
// Most of a Daily 20 should be familiar basics: squats, deadlifts, lunges, presses, rows,
// push-ups, swings. Staples repeating on nearby days feels normal; an unusual move
// repeating looks like a mistake. So each workout gets at most one less-common move,
// and awkward ones (need an anchor, a bench, a wheel or real skill) turn up rarely.
// Every movement not listed here is a staple.

export type Tier = "staple" | "less-common" | "awkward";

/** Unusual variants: fine now and then, one per workout at most. */
const LESS_COMMON = [
  "banded-deadlift", "banded-squats", "banded-chest-press", "banded-hip-thrusts",
  "archer-push-ups", "clapping-push-ups", "deficit-push-ups", "hindu-push-ups", "staggered-push-ups", "ring-push-ups",
  "kb-windmill", "kb-turkish-get-up", "kb-sumo-deadlift-high-pull", "kb-snatch", "dumbbell-hang-clean-and-jerk",
  "sandbag-get-up", "sandbag-snatch",
  "lateral-burpee-over-dumbbell", "tuck-jump-burpees", "frog-pumps", "windshield-wipers", "floor-wipers",
  "box-jump-step-down", "box-step-overs", "box-jump-over", "treadmill-incline-walk", "5k-run",
];

/** Need an anchor, a bench, a wheel, a rope or real skill: rare. Also one per workout at most. */
const AWKWARD = [
  "nordic-hamstring-curls", "sissy-squats", "dragon-flag", "pseudo-planche-push-ups", "l-sit", "skin-the-cat",
  "bar-muscle-up", "legless-rope-climb", "handstand-hold", "wall-walk", "reverse-hypers", "ab-wheel-rollout",
  // Pull-ups are the standard (Rob, Dec 6 2026): chin-ups and negative pull-ups (mostly a
  // scale or swap for pull-ups) are programmed only now and then.
  "chin-ups", "negative-pull-ups",
];

export const TIER_OF: Record<string, Tier> = Object.fromEntries([
  ...LESS_COMMON.map((s) => [s, "less-common"]),
  ...AWKWARD.map((s) => [s, "awkward"]),
]);

/** A movement's pattern and family, from the table above or, failing that, its database pattern. */
export function patternOf(slug: string, dbPattern: string | null): { pattern: Pattern; family: string; tier: Tier } {
  const tier = TIER_OF[slug] ?? "staple";
  return { ...(MOVEMENT_PATTERNS[slug] ?? { pattern: FALLBACK[dbPattern ?? ""] ?? "total", family: slug }), tier };
}
