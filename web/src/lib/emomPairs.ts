// Two-movement EMOM minutes for the Daily 20. No server imports, so the tests can load it.

type Row = { movement: string; slug?: string; reps: string; minute?: number };

/**
 * From this day, a Daily 20 EMOM does two movements every minute: odd minutes one pair, even
 * minutes the other (Rob, Dec 9 2026: one quick set a minute left most of each minute as rest).
 */
export const EMOM_PAIRS_START = "2026-12-10";

/** Fewer reps when a movement shares its minute, so the pair takes about 40-45 seconds. */
function pairedReps<T extends Row>(row: T): T {
  const r = row.reps.trim();
  const plain = r.match(/^(\d+)(\s*reps?)?$/i);
  if (plain) return { ...row, reps: `${Math.max(3, Math.round(Number(plain[1]) * 0.75))}${plain[2] ? " reps" : ""}` };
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

