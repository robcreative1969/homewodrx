// Fuller EMOM minutes (Rob, Dec 9 2026: one quick set a minute left most of it as rest).
// No server imports, so the tests can load it.

type Row = { movement: string; slug?: string; reps: string; minute?: number };

/**
 * From this day, a Daily 20 EMOM does two movements every minute: odd minutes one pair, even
 * minutes the other (Rob, Dec 9 2026: one quick set a minute left most of each minute as rest).
 */
export const EMOM_PAIRS_START = "2026-12-10";

/**
 * Hard bodyweight pushes and pulls. Ten sets of these in 20 minutes adds up fast (Rob, Dec 18:
 * 9 dips every other minute was 90 dips; he kept up for 6 minutes). Capped below.
 */
export const HARD_BODYWEIGHT = /\bdips?\b|pull-?ups?|chin-?ups?|negative|pike|handstand|hspu|hindu|archer|muscle-?ups?|pseudo planche|diamond/i;
/** Most reps a set of a hard bodyweight move: shared minute (10 sets) / one move a minute (5 sets). */
export const HARD_PAIRED_MAX = 5;
export const HARD_BIG_MAX = 8;

/** Fewer reps when a movement shares its minute, so the pair takes about 40-45 seconds. */
function pairedReps<T extends Row>(row: T): T {
  const r = row.reps.trim();
  const plain = r.match(/^(\d+)(\s*reps?)?$/i);
  if (plain) {
    const n = Math.max(3, Math.round(Number(plain[1]) * 0.75));
    return { ...row, reps: `${HARD_BODYWEIGHT.test(row.movement) ? Math.min(HARD_PAIRED_MAX, n) : n}${plain[2] ? " reps" : ""}` };
  }
  const range = r.match(/^(\d+) to (\d+) reps$/i);
  if (range) {
    const lo = Number(range[1]);
    const hi = Math.max(lo + 1, Math.round(Number(range[2]) * 0.6));
    return { ...row, reps: `${lo} to ${hi} reps` };
  }
  const meters = r.match(/^(\d+)\s*m$/i);
  if (meters) return { ...row, reps: `${Math.max(50, Math.round(Number(meters[1]) / 2 / 50) * 50)}m` };
  const cal = r.match(/^(\d+)\s*cal(.*)$/i);
  if (cal) return { ...row, reps: `${Math.max(4, Math.ceil(Number(cal[1]) / 2))} cal${cal[2]}` };
  const secs = r.match(/^(\d+)\s*s$/i);
  if (secs) return { ...row, reps: `${Math.max(15, Math.round((Number(secs[1]) * 0.75) / 5) * 5)}s` };
  return row;
}

/**
 * Four EMOM movements become two pairs. Of the three ways to pair them, the one that keeps
 * two moves of the same kind (two pulls, two leg moves) apart; ties keep the picked order.
 */
export function emomPairs<T extends Row>(rows: T[], groupOf: (slug: string | undefined) => string | undefined): T[] {
  if (rows.length !== 4) return rows;
  const options = [[0, 1, 2, 3], [0, 2, 1, 3], [0, 3, 1, 2]];
  const clash = (a: number, b: number) => {
    const ga = groupOf(rows[a].slug);
    return ga && ga === groupOf(rows[b].slug) ? 1 : 0;
  };
  const best = options.reduce((win, o) => (clash(o[0], o[1]) + clash(o[2], o[3]) < clash(win[0], win[1]) + clash(win[2], win[3]) ? o : win));
  return best.map((i, k) => ({ ...pairedReps(rows[i]), minute: k < 2 ? 1 : 2 }));
}

export const PAIRED_EMOM = {
  description: "Every minute on the minute for 20 minutes. Odd minutes: do the first two movements back to back. Even minutes: the other two. Rest for whatever is left of the minute.",
  scoring: "Note whether you finish both movements before the next minute starts. If you keep missing, cut the reps.",
};

/**
 * The Daily 20's two EMOM styles take turns week by week (Rob, Dec 9 2026: "I'd like the
 * larger rep EMOMs too"): pairs the week of Dec 16, one bigger set a minute the next, and so on.
 */
export const EMOM_STYLE_ANCHOR = "2026-12-16";

export function emomStyle(date: string): "pairs" | "big" {
  const days = Math.round((Date.parse(`${date}T12:00:00Z`) - Date.parse(`${EMOM_STYLE_ANCHOR}T12:00:00Z`)) / 86400000);
  return days < 0 || Math.floor(days / 7) % 2 === 0 ? "pairs" : "big";
}

/**
 * One movement a minute with about half again the reps, so the set fills 35-45 seconds.
 * At most 30 reps. Strength-skill moves (pull-ups, negatives, pistols, handstand work) go up less; Turkish
 * get-ups stay as they are. Runs and rows stop at 200 m, calories at 20, holds at 45 s.
 */
export function biggerReps<T extends Row & { scale?: string; tip?: string }>(row: T): T {
  const name = row.movement;
  if (/get-?up/i.test(name)) return row;
  const skill = /pull-?up|chin-?up|negative|pistol|handstand|muscle|rope climb/i.test(name);
  const f = skill ? 1.25 : 1.5;
  const r = row.reps.trim();
  const range = r.match(/^(\d+) to (\d+) reps$/i);
  if (range) {
    const lo = Number(range[1]) + 1;
    const hi = Number(range[2]) + 2;
    return { ...row, reps: `${lo} to ${hi} reps`, ...(row.scale ? { scale: row.scale.replace(/^Can't get \d+\?/, `Can't get ${lo}?`) } : {}) };
  }
  const plain = r.match(/^(\d+)(\s*reps?)?$/i);
  if (plain) {
    // Even numbers read cleaner (23 → 24); 30 at most, so light moves don't run to 38.
    const n = Number(plain[1]) * f;
    const reps = Math.min(HARD_BODYWEIGHT.test(name) ? HARD_BIG_MAX : 30, n >= 10 ? Math.round(n / 2) * 2 : Math.round(n));
    return { ...row, reps: `${reps}${plain[2] ? " reps" : ""}` };
  }
  const meters = r.match(/^(\d+)\s*m$/i);
  if (meters) return { ...row, reps: `${Math.min(200, Math.round((Number(meters[1]) * f) / 50) * 50)}m` };
  const cal = r.match(/^(\d+)\s*cal(.*)$/i);
  if (cal) return { ...row, reps: `${Math.min(20, Math.round(Number(cal[1]) * f))} cal${cal[2]}` };
  const secs = r.match(/^(\d+)\s*s$/i);
  if (secs) {
    // A hold done on each side (side plank) already takes twice its time: 25 s a side at most.
    if (/each side|per side|side plank/i.test(`${name} ${row.tip ?? ""}`)) return { ...row, reps: `${Math.min(25, Number(secs[1]))}s` };
    return { ...row, reps: `${Math.min(45, Math.round((Number(secs[1]) * f) / 5) * 5)}s` };
  }
  return row;
}

export const BIG_EMOM = {
  description: "Every minute on the minute for 20 minutes, one movement a minute. The sets are big on purpose: aim to finish with 15 to 20 seconds to spare, then rest until the next minute.",
  scoring: "Note whether you finish each minute's set before the next minute starts. If you keep missing, cut the reps.",
};
