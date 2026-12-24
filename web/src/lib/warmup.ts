import { GROUP_OF, patternOf, type Group } from "@/lib/movementPatterns";

// A five to seven minute warm-up for the Daily 20 (Rob, Dec 8 2026: "I just did the Dec 7 WOD and
// could've used a warm-up"). Ten moves, 30 seconds each (a minute for a few), no gear, run back to back:
//   2 to get warm, 4 to loosen up, 3 to wake up the muscles today's workout uses,
//   then an easy practice round of the workout's first movement.
// The mobility and activation picks follow the workout's movement groups, so a leg day
// gets hips and knees ready and a pulling day gets shoulders ready. The same day always
// gets the same warm-up.

export const WARMUP_SECONDS = 30;
/** Moves with several parts, or two slow sides, get a full minute (Rob, Dec 22 2026: thirty
 *  seconds of the World's Greatest Stretch was over before the second side). */
export const LONG_WARMUP_SECONDS = 60;
const LONG_MOVES = new Set(["world-s-greatest-stretch", "spiderman-lunges", "inchworm-walk-out", "inchworms", "thoracic-rotations"]);

/** The whole warm-up in minutes, as shown on the page and the timer. */
export function warmupMinutes(moves: { seconds: number }[]) {
  const minutes = moves.reduce((sum, m) => sum + m.seconds, 0) / 60;
  return `${Number.isInteger(minutes) ? minutes : minutes.toFixed(1)} min`;
}

export type WarmupMove = {
  name: string;
  slug: string | null;
  kind: "stretch" | "movement";
  /** Where the move is explained: /stretches/<slug> or /movements/<slug>. */
  href: string;
  /** One short line: how to do it in the time it gets. */
  note: string;
  seconds: number;
};

type Pick = { slug: string; name: string; note?: string; stretch?: boolean };

const S = (slug: string, name: string, note?: string): Pick => ({ slug, name, note, stretch: true });
const M = (slug: string, name: string, note?: string): Pick => ({ slug, name, note });

const PULSE: Pick[] = [
  M("jumping-jacks", "Jumping Jacks"),
  M("high-knees", "High Knees", "March them if jumping is too much."),
  M("butt-kickers", "Butt Kickers"),
  M("skaters", "Skaters", "Small and easy to start."),
];

const ALTERNATE = "Alternate sides.";
const SWITCH_LEGS = "Switch legs halfway.";

const MOBILITY: Record<Group, Pick[]> = {
  knee: [S("leg-swings-front-to-back", "Leg Swings (Front to Back)", SWITCH_LEGS), S("walking-knee-hugs", "Walking Knee Hugs"), S("spiderman-lunges", "Spiderman Lunges", ALTERNATE), S("ankle-rocks", "Ankle Rocks", SWITCH_LEGS)],
  hip: [S("hamstring-sweeps", "Hamstring Sweeps"), S("leg-swings-front-to-back", "Leg Swings (Front to Back)", SWITCH_LEGS), S("hip-circles", "Hip Circles"), S("frankenstein-walks", "Frankenstein Walks")],
  jump: [S("ankle-rocks", "Ankle Rocks", SWITCH_LEGS), S("leg-swings-front-to-back", "Leg Swings (Front to Back)", SWITCH_LEGS), S("walking-knee-hugs", "Walking Knee Hugs")],
  calves: [S("ankle-rocks", "Ankle Rocks", SWITCH_LEGS)],
  push: [S("arm-circles", "Arm Circles", "Forward, then backward."), S("cross-body-arm-swings", "Cross-Body Arm Swings"), S("thoracic-rotations", "Thoracic Rotations", ALTERNATE), S("wrist-circles", "Wrist Circles")],
  pull: [S("arm-circles", "Arm Circles", "Forward, then backward."), S("cross-body-arm-swings", "Cross-Body Arm Swings"), S("thoracic-rotations", "Thoracic Rotations", ALTERNATE), S("cat-cow-stretch", "Cat-Cow Stretch")],
  core: [S("cat-cow-stretch", "Cat-Cow Stretch"), S("standing-torso-twists", "Standing Torso Twists"), S("hip-circles", "Hip Circles")],
  total: [S("world-s-greatest-stretch", "World's Greatest Stretch", ALTERNATE), S("inchworm-walk-out", "Inchworm Walk-Out"), S("leg-swings-side-to-side", "Leg Swings (Side to Side)", SWITCH_LEGS)],
  engine: [S("leg-swings-front-to-back", "Leg Swings (Front to Back)", SWITCH_LEGS), S("walking-knee-hugs", "Walking Knee Hugs"), S("ankle-rocks", "Ankle Rocks", SWITCH_LEGS)],
};

const ACTIVATION: Record<Group, Pick[]> = {
  knee: [M("air-squats", "Air Squats", "Slow and deep."), M("reverse-lunges", "Reverse Lunges", ALTERNATE), M("lateral-lunges", "Lateral Lunges", ALTERNATE)],
  hip: [M("glute-bridges", "Glute Bridges", "Squeeze at the top."), M("good-mornings", "Good Mornings", "Hands behind your head, soft knees.")],
  jump: [M("air-squats", "Air Squats", "Slow and deep.")],
  calves: [M("air-squats", "Air Squats", "Slow and deep.")],
  push: [M("plank-shoulder-taps", "Plank Shoulder Taps", "Hips still."), M("inchworms", "Inchworms")],
  pull: [M("prone-y-t-raises", "Prone Y-T Raises", "Lift with your upper back, not your neck.")],
  core: [M("dead-bug", "Dead Bug", "Low back stays on the floor."), M("hollow-rocks", "Hollow Rocks", "Knees bent is fine.")],
  total: [M("inchworms", "Inchworms"), M("mountain-climbers", "Mountain Climbers", "Steady, not fast.")],
  engine: [M("mountain-climbers", "Mountain Climbers", "Steady, not fast."), M("high-knees", "High Knees", "March them if jumping is too much.")],
};

/** For movements the pattern list doesn't know (hand-made days): a guess from the name. */
function groupFromName(name: string): Group | undefined {
  const n = name.toLowerCase();
  if (/lunge|squat|step-?up|pistol/.test(n)) return "knee";
  if (/deadlift|swing|good morning|bridge|thrust|hinge/.test(n)) return "hip";
  if (/pull-?up|chin-?up|row|pull-?apart|face pull/.test(n)) return "pull";
  if (/push|press|dip|jerk/.test(n)) return "push";
  if (/burpee|crawl|clean|snatch|get-?up/.test(n)) return "total";
  return undefined;
}

/** The same move under two names (a movement and a stretch): use only one of them. */
const SAME: Record<string, string> = { inchworms: "inchworm-walk-out", "inchworm-walk-out": "inchworms" };

function mark(used: Set<string>, slug: string) {
  used.add(slug);
  if (SAME[slug]) used.add(SAME[slug]);
}

/** Round-robin across the day's groups, in workout order, without repeats. */
function roundRobin(groups: Group[], pools: Record<Group, Pick[]>, count: number, skip: Set<string>, fill: Pick[]) {
  const out: Pick[] = [];
  const lists = groups.map((g) => pools[g]);
  for (let i = 0; out.length < count && i < 6; i++) {
    for (const list of lists) {
      const p = list[i];
      if (p && !skip.has(p.slug)) {
        out.push(p);
        mark(skip, p.slug);
        if (out.length === count) break;
      }
    }
  }
  for (const p of fill) {
    if (out.length >= count) break;
    if (!skip.has(p.slug)) {
      out.push(p);
      mark(skip, p.slug);
    }
  }
  return out;
}

/**
 * The warm-up for a workout, from its movements' slugs (in workout order), names and gear.
 * `seed` (the day number) picks which two moves start it, so it isn't always jumping jacks.
 */
export function warmupFor(workout: { slug: string | null; name: string; group?: Group }[], hasGear: boolean, seed: number): WarmupMove[] {
  const groups: Group[] = [];
  for (const m of workout) {
    const g = m.group ?? groupFromName(m.name) ?? GROUP_OF[patternOf(m.slug ?? "", null).pattern];
    if (g && !groups.includes(g)) groups.push(g);
  }
  if (!groups.length) groups.push("total");

  const used = new Set(workout.map((m) => m.slug ?? ""));
  for (const slug of [...used]) mark(used, slug);
  const start = Math.abs(seed) % PULSE.length;
  const pulse = [PULSE[start], PULSE[(start + 1) % PULSE.length]].filter((p) => !used.has(p.slug));
  for (const p of pulse) mark(used, p.slug);
  const mobility = roundRobin(groups, MOBILITY, 4, used, MOBILITY.total);
  // Nine before the practice round: activation fills whatever pulse and mobility left.
  const activation = roundRobin(groups, ACTIVATION, 9 - pulse.length - mobility.length, used, ACTIVATION.total);

  const moves: WarmupMove[] = [...pulse, ...mobility, ...activation].map((p) => ({
    name: p.name,
    slug: p.slug,
    kind: p.stretch ? "stretch" : "movement",
    href: `/${p.stretch ? "stretches" : "movements"}/${p.slug}`,
    note: p.note ?? (p.stretch ? "Slow and controlled." : "Easy pace."),
    seconds: LONG_MOVES.has(p.slug) ? LONG_WARMUP_SECONDS : WARMUP_SECONDS,
  }));
  // Last: the workout's first movement, light and easy, so the first real rep isn't the first rep.
  const first = workout[0];
  if (first) {
    moves.push({
      name: first.name,
      slug: first.slug,
      kind: "movement",
      href: first.slug ? `/movements/${first.slug}` : "",
      note: hasGear && /\b(kb|kettlebell|db|dumbbell|barbell|band|banded|wall ball|sandbag|mace|slam ball|med ball)\b/i.test(first.name) ? "Practice round: light weight, easy pace." : "Practice round: easy pace.",
      seconds: WARMUP_SECONDS,
    });
  }
  return moves;
}

/** True for the movement groups the warm-up has moves for. */
export function isWarmupGroup(g: string | undefined): g is Group {
  return Boolean(g && g in MOBILITY);
}

/** The Daily 20's warm-up. `linkFor` finds a movement's slug when a hand-made day lacks one. */
export function dailyWarmup(
  wod: { date: string; rows: { movement: string; slug?: string }[]; equipment: string[] },
  linkFor: (name: string) => string | null,
  /** Each movement's group, from the movement pool (database patterns included). */
  groupOf: (slug: string) => string | undefined = () => undefined,
): WarmupMove[] {
  const hasGear = wod.equipment.some((e) => !/^(none|bodyweight)$/i.test(e));
  return warmupFor(
    wod.rows.map((r) => {
      const slug = r.slug ?? linkFor(r.movement);
      const g = slug ? groupOf(slug) : undefined;
      return { slug, name: r.movement.replace(/^Minute \d+:\s*/, ""), group: isWarmupGroup(g) ? g : undefined };
    }),
    hasGear,
    Number(wod.date.slice(8)),
  );
}
