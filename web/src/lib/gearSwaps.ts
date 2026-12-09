// No-gear swaps for The Daily 20: next to each movement that needs gear, a bodyweight
// move to do instead, so everyone can do the same workout (Rob, Dec 1 2026). Same reps or
// time as the movement it replaces unless the swap says otherwise.
//
//   gear: what the original needs, as in "No kettlebell?"
//   swap: a bodyweight movement on the site (slug + name, so it links to its page), or
//         plain words when the swap isn't a movement of its own (table rows, no-weight
//         versions).
//
// `npm run test:daily20` checks that every gear movement the Daily 20 can pick has a swap
// here and that every linked swap is a bodyweight movement whose name still matches.

export type GearSwap = { gear: string; swap: string; slug?: string };

const KB = "kettlebell";
const DB = "dumbbells";
const BAR = "pull-up bar";
const ROPE = "jump rope";
const BANDS = "bands";
const BOX = "box";
const BALL = "ball";
const BARBELL = "barbell";

/** The bodyweight movements swaps link to, with their names on the site. */
export const MOVES = {
  "air-squats": "Air Squats",
  "bear-crawls": "Bear Crawls",
  "broad-jumps": "Broad Jumps",
  burpees: "Burpees",
  "flutter-kicks": "Flutter Kicks",
  "glute-bridges": "Glute Bridges",
  "good-mornings": "Good Mornings",
  "hip-thrusts": "Hip Thrusts",
  "hollow-holds": "Hollow Holds",
  "hollow-rocks": "Hollow Rocks",
  "jump-squats": "Jump Squats",
  "jumping-jacks": "Jumping Jacks",
  "mountain-climbers": "Mountain Climbers",
  "pike-push-ups": "Pike Push-Ups",
  "plank-shoulder-taps": "Plank Shoulder Taps",
  "prone-cobra": "Prone Cobra",
  "push-ups": "Push-Ups",
  "reverse-lunges": "Reverse Lunges",
  "romanian-deadlift-bodyweight": "Romanian Deadlift (Bodyweight)",
  "russian-twists": "Russian Twists",
  "squat-thrusts": "Squat Thrusts",
  "sumo-squats": "Sumo Squats",
  "superman-hold": "Superman Hold",
  "table-rows": "Table Rows",
  "doorframe-rows": "Doorframe Rows",
  "tricep-dips": "Tricep Dips",
  "tuck-jumps": "Tuck Jumps",
  "v-ups": "V-Ups",
  "walking-lunges": "Walking Lunges",
} as const;
type Move = keyof typeof MOVES;

/** A swap that links to a bodyweight movement page. */
const to = (gear: string, slug: Move): GearSwap => ({ gear, swap: MOVES[slug], slug });
/** A swap in plain words. */
const say = (gear: string, swap: string): GearSwap => ({ gear, swap });
/** A swap in plain words that also links to a movement page (shown as a link once it exists). */
const sayLinked = (gear: string, swap: string, slug: Move): GearSwap => ({ gear, swap, slug });

const TABLE_ROWS = "Rows under a sturdy table";
const tableRows = (gear: string) => sayLinked(gear, TABLE_ROWS, "table-rows");

export const GEAR_SWAPS: Record<string, GearSwap> = {
  // Kettlebell
  "kettlebell-swings": to(KB, "glute-bridges"),
  "russian-kettlebell-swings": to(KB, "glute-bridges"),
  "kb-deadlift": to(KB, "romanian-deadlift-bodyweight"),
  "kb-single-leg-deadlift": say(KB, "Single-leg Romanian deadlifts, no weight"),
  "kb-sumo-deadlift-high-pull": to(KB, "sumo-squats"),
  "kb-goblet-squats": to(KB, "air-squats"),
  "kb-thruster": to(KB, "squat-thrusts"),
  "kb-push-press": to(KB, "pike-push-ups"),
  "kb-overhead-press": to(KB, "pike-push-ups"),
  "kb-rows": tableRows(KB),
  "kb-clean": to(KB, "jump-squats"),
  "kb-snatch": to(KB, "burpees"),
  "kb-turkish-get-up": say(KB, "Turkish get-ups, no weight"),
  "kb-windmill": say(KB, "Windmills, no weight"),
  "kb-farmer-carry": to(KB, "bear-crawls"),

  // Dumbbells
  "db-goblet-squat": to(DB, "air-squats"),
  "dumbbell-front-squat": to(DB, "air-squats"),
  "db-deadlift": to(DB, "romanian-deadlift-bodyweight"),
  "db-romanian-deadlift": to(DB, "romanian-deadlift-bodyweight"),
  "db-lunges": to(DB, "walking-lunges"),
  "db-step-ups": to(DB, "reverse-lunges"),
  "db-thrusters": to(DB, "squat-thrusts"),
  "db-shoulder-press": to(DB, "pike-push-ups"),
  "db-push-press": to(DB, "pike-push-ups"),
  "db-arnold-press": to(DB, "pike-push-ups"),
  "db-floor-press": to(DB, "push-ups"),
  "db-lateral-raises": say(DB, "Arm circles, slow and wide"),
  "db-front-raises": say(DB, "Arm circles, slow and wide"),
  "db-bicep-curls": tableRows(DB),
  "db-bent-over-row": tableRows(DB),
  "db-renegade-row": to(DB, "plank-shoulder-taps"),
  "db-clean": to(DB, "jump-squats"),
  "db-snatch": to(DB, "burpees"),
  "db-clean-and-press": to(DB, "burpees"),
  "dumbbell-hang-clean-and-jerk": to(DB, "burpees"),
  "lateral-burpee-over-dumbbell": say(DB, "Burpees, jumping sideways over a line"),
  "db-farmer-carry": to(DB, "bear-crawls"),
  "farmers-carry": to(DB, "bear-crawls"),

  // Pull-up bar, rings, parallettes
  "pull-ups": tableRows(BAR),
  "chin-ups": tableRows(BAR),
  "negative-pull-ups": tableRows(BAR),
  "bar-muscle-up": to(BAR, "burpees"),
  "toes-to-bar": to(BAR, "v-ups"),
  "hanging-knee-raises": to(BAR, "flutter-kicks"),
  "skin-the-cat": to("rings", "hollow-rocks"),
  "ring-push-ups": to("rings", "push-ups"),
  "l-sit": to("parallettes", "hollow-holds"),
  "bar-dips": to("dip bars", "tricep-dips"),

  // Jump rope
  "single-unders": to(ROPE, "jumping-jacks"),
  "jump-rope-intervals": to(ROPE, "jumping-jacks"),
  "double-unders": say(ROPE, "Jumping jacks, twice as many"),

  // Bands
  "banded-squats": to(BANDS, "air-squats"),
  "banded-deadlift": to(BANDS, "good-mornings"),
  "banded-hip-thrusts": to(BANDS, "hip-thrusts"),
  "banded-rows": tableRows(BANDS),
  "banded-face-pulls": to(BANDS, "prone-cobra"),
  "banded-pull-aparts": to(BANDS, "superman-hold"),
  "banded-chest-press": to(BANDS, "push-ups"),

  // Box
  "step-ups": to(BOX, "reverse-lunges"),
  "box-jumps": to(BOX, "tuck-jumps"),
  "box-jump-over": to(BOX, "broad-jumps"),
  "burpee-box-jump-over": to(BOX, "burpees"),

  // Medicine ball and slam ball
  "wall-balls": to(BALL, "jump-squats"),
  "medicine-ball-clean": to(BALL, "jump-squats"),
  "medicine-ball-slam": to(BALL, "burpees"),
  "ball-slams": to(BALL, "burpees"),
  "overhead-slam": to(BALL, "burpees"),
  "rotational-ball-slams": to(BALL, "russian-twists"),
  "slam-ball-squat": to(BALL, "air-squats"),
  "slam-ball-clean": to(BALL, "jump-squats"),
  "slam-ball-over-the-shoulder": to(BALL, "burpees"),
  "bear-hug-ball-carry": to(BALL, "bear-crawls"),

  // Barbell (hand-made Daily 20s can use these)
  deadlifts: to(BARBELL, "romanian-deadlift-bodyweight"),
  "romanian-deadlift": to(BARBELL, "romanian-deadlift-bodyweight"),
  "back-squat": to(BARBELL, "air-squats"),
  "front-squats": to(BARBELL, "air-squats"),
  "zercher-squat": to(BARBELL, "air-squats"),
  thrusters: to(BARBELL, "squat-thrusts"),
  "overhead-press": to(BARBELL, "pike-push-ups"),
  "shoulder-to-overhead": to(BARBELL, "pike-push-ups"),
  "barbell-lunge": to(BARBELL, "walking-lunges"),
  "barbell-hip-thrust": to(BARBELL, "hip-thrusts"),
  "barbell-good-morning": to(BARBELL, "good-mornings"),
};

/**
 * A second choice for when a swap is already in the workout, as one of its own moves or
 * as the swap for an earlier one, so a workout never says "Air Squats" twice.
 */
const SECOND: Record<string, Move> = {
  "air-squats": "sumo-squats",
  "sumo-squats": "jump-squats",
  "jump-squats": "tuck-jumps",
  "tuck-jumps": "broad-jumps",
  "pike-push-ups": "push-ups",
  "push-ups": "pike-push-ups",
  burpees: "squat-thrusts",
  "squat-thrusts": "burpees",
  "romanian-deadlift-bodyweight": "good-mornings",
  "good-mornings": "romanian-deadlift-bodyweight",
  "walking-lunges": "reverse-lunges",
  "reverse-lunges": "walking-lunges",
  "glute-bridges": "hip-thrusts",
  "hip-thrusts": "glute-bridges",
  "bear-crawls": "mountain-climbers",
  "plank-shoulder-taps": "mountain-climbers",
  "v-ups": "hollow-rocks",
  "flutter-kicks": "hollow-rocks",
  "hollow-rocks": "v-ups",
  "hollow-holds": "hollow-rocks",
  "jumping-jacks": "mountain-climbers",
  "prone-cobra": "superman-hold",
  "superman-hold": "prone-cobra",
  "table-rows": "doorframe-rows",
  "doorframe-rows": "superman-hold",
};

/** The no-gear swap for a movement, or null for bodyweight moves and anything unmapped. */
export function gearSwapFor(slug: string | null | undefined): GearSwap | null {
  return (slug && GEAR_SWAPS[slug]) || null;
}

/**
 * Swaps for a whole workout, one per movement (null where none is needed), with no swap
 * repeating another swap or one of the workout's own moves.
 */
export function gearSwapsFor(slugs: (string | null | undefined)[]): (GearSwap | null)[] {
  const used = new Set(slugs.filter((s): s is string => !!s));
  return slugs.map((slug) => {
    let swap = gearSwapFor(slug);
    if (!swap) return null;
    for (let tries = 0; tries < 4 && used.has(swap.slug ?? swap.swap); tries++) {
      const next: Move | undefined = SECOND[swap.slug ?? swap.swap];
      if (!next) break;
      swap = to(swap.gear, next);
    }
    used.add(swap.slug ?? swap.swap);
    return swap;
  });
}
