import "server-only";
import { cache } from "react";
import { FORMAT_LABEL, type Format, type Level } from "@/lib/generator";
import { DEFAULT_DAILY_CONFIG, VARIETY_START, LOOKBACK_DAYS, daySettings, dayOfWeek, plannedDaily20, seedForDate, shiftDate, type DailyConfig, type ManualDays } from "@/lib/dailyPlan";
import { equipmentLabel } from "@/lib/builderOptions";
import { loadMovementPool } from "@/lib/movementPool";
import { publicClient } from "@/lib/supabase/public";
import { BIG_EMOM, EMOM_PAIRS_START, PAIRED_EMOM, biggerReps, emomPairs, emomStyle } from "@/lib/emomPairs";

// The Daily 20 and The Daily 10: one workout and one stretch routine per day, the same
// for everyone. Ported from the old site's js/daily-wod.js and js/daily-stretch.js with
// two fixes: movements and stretches are read in a fixed order (the old code's random
// database order let the same date produce different workouts), and "today" is always
// US Eastern time, as the daily email already uses.

export const DAILY_TIME_ZONE = "America/New_York";

/** Today's date in US Eastern time, as YYYY-MM-DD. */
export function todayEastern(now = new Date()) {
  return now.toLocaleDateString("en-CA", { timeZone: DAILY_TIME_ZONE });
}

/** The first day in the past Daily 20s list and the sitemap: the day the new site went live. */
export const ARCHIVE_START = "2026-11-22";

export { shiftDate, DEFAULT_DAILY_CONFIG, type DailyConfig };

/** Every past day from ARCHIVE_START up to yesterday, newest first. */
export function pastDays(today: string): string[] {
  const out: string[] = [];
  for (let d = shiftDate(today, -1); d >= ARCHIVE_START; d = shiftDate(d, -1)) out.push(d);
  return out;
}

export function isDateString(s: unknown): s is string {
  return typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T12:00:00Z`));
}

function seededRng(seed: number) {
  let s = seed;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) | 0;
    return (s >>> 0) / 4294967296;
  };
}

function seededShuffle<T>(arr: T[], rng: () => number) {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// ── The Daily 20 ─────────────────────────────────────────────────────────────
// The day's settings (level, focus, format) come from the admin's daily_wod_config;
// the workout itself comes from the shared generator, seeded by the date. From
// VARIETY_START on, each day also steers clear of the last few days' movements
// (dailyPlan.ts).

export type DailyRow = {
  movement: string;
  slug?: string;
  reps: string;
  tip?: string;
  scale?: string;
  /** EMOM: rows with the same number are done together in one minute. */
  minute?: number;
};

/**
 * American swings go overhead, which is hard to learn and needs ceiling room at home, so
 * every Daily 20 with them offers the Russian swing as the scale (Rob, Dec 8 2026).
 */
function withSwingScale(row: DailyRow): DailyRow {
  if (row.scale || !(row.slug === "kettlebell-swings" || /^(american )?(kb|kettlebell) swings?$/i.test(row.movement.trim()))) return row;
  return { ...row, scale: "New to swings or low ceiling? Russian KB Swings, to eye level." };
}

/** From this day, EMOM pull-ups and chin-ups get a rep range instead of one number (Rob, Dec 2 2026). */
export const PULL_RANGE_START = "2026-12-03";
const PULL_RANGE = [3, 8] as const;

/**
 * Pull-ups and chin-ups take strength and skill, so one number is too hard for some and too
 * easy for others. In an EMOM they get a range, and a line for anyone below the low end.
 */
function withPullRange(row: DailyRow, format: string, date: string): DailyRow {
  if (date < PULL_RANGE_START) return row;
  // For Time ladders: a third of the reps for pull-ups, chin-ups and negatives (30-20-10
  // negatives was 60 slow reps; Rob, Dec 2 2026). 21-15-9 becomes 7-5-3.
  if (format === "fortime" && /pull-?ups?|chin-?ups?/i.test(row.movement) && /^\d+(-\d+)+$/.test(row.reps.trim())) {
    return { ...row, reps: row.reps.trim().split("-").map((n) => Math.max(1, Math.round(Number(n) / 3))).join("-") };
  }
  // AMRAPs: half the pull-up and chin-up reps per round, at least 3 (7-10 every round was
  // too many for most people; Rob, Dec 3 2026). Negatives stay as they are.
  if (format === "amrap" && /^(pull|chin)-?ups?$/i.test(row.movement.trim()) && /^\d+$/.test(row.reps.trim())) {
    return { ...row, reps: String(Math.max(3, Math.round(Number(row.reps) / 2))) };
  }
  if (format !== "emom") return row;
  const kind = /^chin-ups?$/i.test(row.movement) ? "chin-ups" : /^pull-ups?$/i.test(row.movement) ? "pull-ups" : null;
  if (!kind) return row;
  const [lo, hi] = PULL_RANGE;
  return { ...row, reps: `${lo} to ${hi} reps`, scale: `Can't get ${lo}? Jumping ${kind} or slow negatives for the rest.` };
}

export type Daily20 = {
  date: string;
  title: string;
  format: Format;
  formatLabel: string;
  description: string;
  scoring: string;
  rows: DailyRow[];
  rounds?: number;
  timeCap?: number;
  /** Stations: seconds at each station and rest between rounds. */
  stationSeconds?: number;
  restSeconds?: number;
  difficulty: Level;
  bodyFocus: string;
  equipment: string[];
  isManual: boolean;
};

/** The admin's Daily 20 settings (daily_wod_config, row id 1), over the defaults. */
export const loadConfig = cache(async (): Promise<DailyConfig> => {
  const { data } = await publicClient().from("daily_wod_config").select("config").maybeSingle();
  return { ...DEFAULT_DAILY_CONFIG, ...((data?.config as Partial<DailyConfig>) ?? {}) };
});

/** Hand-made Daily 20s from just before VARIETY_START on, so the next days avoid their movements too. */
const loadManualDays = cache(async (): Promise<ManualDays> => {
  const { data } = await publicClient()
    .from("daily_wods")
    .select("wod_date, workout_data")
    .gte("wod_date", shiftDate(VARIETY_START, -LOOKBACK_DAYS));
  const out: ManualDays = {};
  for (const r of data ?? []) {
    const rows = (r.workout_data as { rows?: DailyRow[] } | null)?.rows;
    if (rows?.length) out[r.wod_date as string] = rows;
  }
  return out;
});

/** "then rest 60 seconds" → 60, "rest 1 minute" → 60. */
function restFromText(text: string | undefined): number | undefined {
  const m = (text ?? "").match(/rest (\d+) (second|sec|minute|min)/i);
  if (!m) return undefined;
  return /^min/i.test(m[2]) ? Number(m[1]) * 60 : Number(m[1]);
}

/**
 * For Time days say "every movement for 30 reps, then 20, then 10", but pull-ups and the like
 * get a smaller ladder (10-7-3). Name those in the description so it matches the list (Rob, Dec 18).
 */
function ladderNote(description: string, rows: { movement: string; reps: string }[]): string {
  const m = description.match(/^Do every movement for (\d+) reps, then (\d+), then (\d+), as fast as you can\./);
  if (!m || /\bgo \d+, \d+/.test(description)) return description;
  const main = `${m[1]}-${m[2]}-${m[3]}`;
  const others = rows.filter((r) => /^\d+-\d+-\d+$/.test(r.reps.trim()) && r.reps.trim() !== main);
  if (!others.length) return description;
  const notes = others.map((r) => {
    const [a, b, c] = r.reps.trim().split("-");
    return `${r.movement} go ${a}, ${b}, then ${c}.`;
  });
  return description.replace(m[0], `${m[0]} ${notes.join(" ")}`);
}

export const getDaily20 = cache(async (date: string): Promise<Daily20 | null> => {
  const { data: override } = await publicClient()
    .from("daily_wods")
    .select("workout_data")
    .eq("wod_date", date)
    .maybeSingle();
  const config = await loadConfig();
  const { level, bodyFocus } = daySettings(date, config);

  if (override?.workout_data) {
    const w = override.workout_data as Partial<Daily20> & { rows?: DailyRow[] };
    const format = (w.format as Format) ?? "amrap";
    return {
      date,
      title: w.title ?? "The Daily 20",
      format,
      formatLabel: FORMAT_LABEL[format] ?? String(format),
      description: ladderNote(w.description ?? "", w.rows ?? []),
      scoring: w.scoring ?? "",
      rows: (w.rows ?? []).map(withSwingScale),
      rounds: w.rounds,
      timeCap: w.timeCap,
      // Stations days need their timing too, or the timer falls back to 60 s and no rest.
      stationSeconds: w.stationSeconds,
      // Saved (locked) circuits predate restSeconds; their description says the rest ("then rest 60 seconds").
      restSeconds: w.restSeconds ?? (format === "circuit" ? restFromText(w.description) : undefined),
      difficulty: (w.difficulty as Level) ?? level,
      bodyFocus: w.bodyFocus ?? bodyFocus,
      equipment: w.equipment ?? [],
      isManual: true,
    };
  }

  const [pool, manual] = await Promise.all([loadMovementPool(), date >= VARIETY_START ? loadManualDays() : {}]);
  const workout = plannedDaily20(date, pool, config, manual);
  if (!workout) return null;
  let rows = workout.rows.map((r) => withSwingScale(withPullRange({ movement: r.movement, slug: r.slug, reps: r.reps, tip: r.tip }, workout.format, date)));
  // Fuller EMOM minutes from Dec 10: two movements a minute one week, bigger sets the next.
  const fuller = workout.format === "emom" && date >= EMOM_PAIRS_START;
  const paired = fuller && emomStyle(date) === "pairs" && rows.length === 4;
  const big = fuller && !paired;
  if (paired) {
    const groups = new Map(pool.map((m) => [m.slug, m.move?.group]));
    rows = emomPairs(rows, (slug) => (slug ? groups.get(slug) : undefined));
  } else if (big) {
    rows = rows.map(biggerReps);
  }
  return {
    date,
    title: "The Daily 20",
    format: workout.format,
    formatLabel: workout.formatLabel,
    description: paired ? PAIRED_EMOM.description : big ? BIG_EMOM.description : ladderNote(workout.description, rows),
    scoring: paired ? PAIRED_EMOM.scoring : big ? BIG_EMOM.scoring : workout.scoring,
    rows,
    rounds: workout.rounds,
    timeCap: workout.format === "fortime" ? 20 : undefined,
    stationSeconds: workout.stationSeconds,
    restSeconds: workout.restSeconds,
    difficulty: level,
    bodyFocus,
    equipment: workout.equipment.map(equipmentLabel),
    isManual: false,
  };
});

export function bodyFocusLabel(focus: string) {
  const labels: Record<string, string> = {
    "full-body": "Full Body",
    "upper-body": "Upper Body",
    "lower-body": "Lower Body",
    core: "Core",
    cardio: "Conditioning",
    "legs-glutes": "Legs and Glutes",
    push: "Push",
    pull: "Pull",
  };
  return labels[focus] ?? focus;
}

// ── The Daily 10 ─────────────────────────────────────────────────────────────

export type Daily10Row = { name: string; slug: string; hold: number; sides: boolean; tip: string };
export type Daily10 = { date: string; label: string; rows: Daily10Row[]; totalSeconds: number; totalMin: number };

const THEMES: Record<number, { focus: string[]; label: string }> = {
  0: { focus: ["hips", "full"], label: "Full Body Recovery" },
  1: { focus: ["hips", "full"], label: "Hips and Lower Body" },
  2: { focus: ["hamstrings", "full"], label: "Hamstrings and Posterior Chain" },
  3: { focus: ["shoulders", "chest", "full"], label: "Shoulders and Upper Back" },
  4: { focus: ["hips", "back", "full"], label: "Hip and Thoracic Reset" },
  5: { focus: ["full"], label: "Full Body Flush" },
  6: { focus: ["hamstrings", "hips", "full"], label: "Recovery and Mobility" },
};

export const getDaily10 = cache(async (date: string): Promise<Daily10 | null> => {
  const { data, error } = await publicClient()
    .from("stretches")
    .select("name, slug, focus, sides, hold_intermediate, tip, created_at")
    .order("name");
  if (error) throw new Error(`Could not load stretches: ${error.message}`);
  // A stretch joins the Daily 10 the day after it's added, so earlier days never change.
  const dayStart = `${date}T00:00:00-05:00`;
  const stretches = (data ?? []).filter((s) => !s.created_at || new Date(s.created_at) < new Date(dayStart));
  if (!stretches.length) return null;

  const theme = THEMES[dayOfWeek(date)] ?? THEMES[0];
  const rng = seededRng(seedForDate(date));
  const focused = stretches.filter((s) => theme.focus.some((f) => (s.focus ?? []).includes(f)));
  const others = stretches.filter((s) => !focused.includes(s));
  const pool = focused.length >= 5 ? focused : [...focused, ...others];
  const shuffled = seededShuffle(pool, rng);

  const TARGET = 600;
  const selected: typeof stretches = [];
  let total = 0;
  for (const s of shuffled) {
    if (selected.length >= 8) break;
    const hold = s.hold_intermediate || 40;
    const effective = s.sides ? hold * 2 : hold;
    if (total + effective > TARGET + 120) break;
    selected.push(s);
    total += effective;
    if (total >= TARGET && selected.length >= 5) break;
  }
  while (selected.length < 5 && selected.length < shuffled.length) {
    const next = shuffled.find((s) => !selected.includes(s));
    if (!next) break;
    selected.push(next);
    total += (next.sides ? 2 : 1) * (next.hold_intermediate || 40);
  }

  return {
    date,
    label: theme.label,
    rows: selected.map((s) => ({
      name: s.name,
      slug: s.slug,
      hold: s.hold_intermediate || 40,
      sides: !!s.sides,
      tip: s.tip ?? "",
    })),
    totalSeconds: total,
    totalMin: Math.round(total / 60),
  };
});

export function formatLongDate(date: string) {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}
