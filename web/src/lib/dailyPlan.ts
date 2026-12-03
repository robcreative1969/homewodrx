// The Daily 20's day-by-day plan, kept free of the database so it can be tested on its
// own (scripts/daily20.test.mjs). Each day is still the same for everyone and the same
// every time it's built: a date's workout depends only on the movement list, the admin's
// settings, any hand-made workouts, and the days before it, which are built the same way.

import { generateWorkout, STATION_SECONDS, type Focus, type Format, type GeneratedWorkout, type Level, type PoolMovement, type RecentDay } from "./generator";

/** The first day built with the variety rules. Days before it keep the workouts they had. */
export const VARIETY_START = "2026-12-08";

/**
 * From this day, one Circuit day a week becomes a Stations day (max reps at each station,
 * Fight Gone Bad style). Which day and how long each station runs change week to week
 * (Rob, Dec 2 2026: "it doesn't have to be a rule").
 */
export const STATIONS_START = "2026-12-12";

/** A day's format, after the weekly Stations swap; and the station length on a Stations day. */
export function dayFormat(date: string, config: DailyConfig): { format: Format; stationSeconds?: number } {
  const base = daySettings(date, config).format;
  if (base !== "circuit" || date < STATIONS_START) return { format: base };
  // Weeks run Monday to Sunday, so a weekend's Saturday and Sunday share one pick.
  const monday = shiftDate(date, -((dayOfWeek(date) + 6) % 7));
  const circuitDays = [1, 2, 3, 4, 5, 6, 0].filter((d) => (config.formatByDay[d] ?? "amrap") === "circuit");
  const mix = (n: number) => (Math.imul(n ^ 0x2c1b3c6d, 0x297a2d39) >>> 0) % 1000;
  const week = mix(seedForDate(monday));
  if (circuitDays[week % circuitDays.length] !== dayOfWeek(date)) return { format: base };
  // Station length takes turns week by week (30s, 45s, 1 min), so the mix stays even.
  const weeks = Math.round((Date.parse(`${monday}T12:00:00Z`) - Date.parse("2026-12-07T12:00:00Z")) / (7 * 86400000));
  return { format: "stations", stationSeconds: STATION_SECONDS[((weeks % 3) + 3) % 3] };
}

/** How many earlier days a workout looks back at. */
export const LOOKBACK_DAYS = 3;

export type DailyConfig = {
  equipment: string[];
  difficultyByDay: Record<number, Level>;
  bodyFocusByDay: Record<number, Focus>;
  formatByDay: Record<number, Format>;
};

export const DEFAULT_DAILY_CONFIG: DailyConfig = {
  equipment: ["bodyweight", "kettlebell", "dumbbell", "pullupbar", "jumprope", "resistancebands"],
  difficultyByDay: { 0: "beginner", 1: "intermediate", 2: "advanced", 3: "intermediate", 4: "advanced", 5: "advanced", 6: "intermediate" },
  bodyFocusByDay: { 0: "core", 1: "full-body", 2: "lower-body", 3: "upper-body", 4: "cardio", 5: "full-body", 6: "legs-glutes" },
  formatByDay: { 0: "circuit", 1: "amrap", 2: "fortime", 3: "emom", 4: "amrap", 5: "fortime", 6: "circuit" },
};

/** "2026-12-01" plus or minus whole days. */
export function shiftDate(date: string, days: number) {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function seedForDate(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return y * 10000 + m * 100 + d;
}

export function dayOfWeek(date: string) {
  return new Date(`${date}T12:00:00Z`).getUTCDay();
}

export function daySettings(date: string, config: DailyConfig) {
  const dow = dayOfWeek(date);
  return {
    level: config.difficultyByDay[dow] ?? ("intermediate" as Level),
    bodyFocus: config.bodyFocusByDay[dow] ?? ("full-body" as Focus),
    format: config.formatByDay[dow] ?? ("amrap" as Format),
  };
}

/** The movements of a hand-made Daily 20, as slugs (rows may carry only a name). */
export type ManualDays = Record<string, { slug?: string; movement?: string }[]>;

type Plan = { key: string; days: Map<string, GeneratedWorkout | null> };
let memo: Plan | null = null;

/**
 * The generated Daily 20 for `date` (null when the pool can't make one). Days from
 * VARIETY_START on are built in order, each one avoiding the last few days' movements.
 * Results are kept between calls while the inputs stay the same.
 */
export function plannedDaily20(date: string, pool: PoolMovement[], config: DailyConfig, manual: ManualDays = {}): GeneratedWorkout | null {
  const build = (d: string, recent?: RecentDay[]) => {
    const s = daySettings(d, config);
    const f = dayFormat(d, config);
    return generateWorkout(
      pool,
      { equipment: config.equipment ?? ["bodyweight"], focus: [s.bodyFocus], level: s.level, format: f.format, stationSeconds: f.stationSeconds, minutes: 20 },
      seedForDate(d),
      recent ? { recent } : undefined,
    );
  };
  if (date < VARIETY_START) return build(date);

  const key = JSON.stringify([pool.map((m) => [m.slug, m.reps, m.equipment, m.move]), config, manual]);
  if (memo?.key !== key) memo = { key, days: new Map() };
  const days = memo.days;

  const bySlug = new Map(pool.map((m) => [m.slug, m]));
  const byName = new Map(pool.map((m) => [m.name.toLowerCase(), m]));
  const recentDay = (d: string): RecentDay => {
    const rows = manual[d] ?? (d < VARIETY_START ? build(d) : days.get(d))?.rows ?? [];
    const moves = rows
      .map((r) => (r.slug && bySlug.get(r.slug)) || byName.get((r.movement ?? "").toLowerCase()))
      .filter((m): m is PoolMovement => !!m);
    return { slugs: moves.map((m) => m.slug), families: moves.map((m) => m.move?.family ?? m.slug) };
  };

  for (let d = VARIETY_START; d <= date; d = shiftDate(d, 1)) {
    if (days.has(d)) continue;
    const recent = Array.from({ length: LOOKBACK_DAYS }, (_, i) => recentDay(shiftDate(d, -(i + 1))));
    days.set(d, build(d, recent));
  }
  return days.get(date) ?? null;
}
