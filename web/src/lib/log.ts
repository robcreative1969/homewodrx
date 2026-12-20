// Logging: what a result points at, how scores are typed and shown, and the
// consistency numbers on the History page. Safe to use in the browser.

export type ScoreKind = "time" | "rounds" | "reps";

/** What a "Mark as done" saves against. */
export type LogTarget =
  | { source: "library"; slug: string; title: string; score: ScoreKind }
  | { source: "daily20"; date: string; title: string; score: ScoreKind }
  /**
   * query is the builder link without "?", so History can link back to it. A follow-along
   * video saves here too, with query "video=<collection>/<video>" (no new database column).
   */
  | { source: "builder"; title: string; score: ScoreKind; query?: string };

/** The builder_query a follow-along video is logged under. */
export const videoQuery = (collection: string, video: string) => `video=${collection}/${video}`;

/** A row from public.results, as the log screens read it. */
export type LogEntry = {
  id: string;
  source: "library" | "daily20" | "builder" | "activity" | "custom";
  title: string | null;
  benchmark_slug: string | null;
  daily20_date: string | null;
  /** Builder entries only; missing on rows logged before step 3. */
  builder_query?: string | null;
  activity_type: string | null;
  activity_name: string | null;
  distance_value: number | null;
  distance_unit: string | null;
  duration_seconds: number | null;
  score_display: string | null;
  score_seconds: number | null;
  score_rounds: number | null;
  score_reps: number | null;
  is_rx: boolean | null;
  notes: string | null;
  date: string;
  created_at: string;
  /** Your own workout only: the movements and their sets (Dec 11 migration). */
  exercises?: Exercise[] | null;
  /** Not a column: for a workout saved with no score, how that workout is scored (History adds it). */
  score_kind?: ScoreKind | null;
  /** Not a column: the workout's per-minute (EMOM) or per-round boxes, so Edit can fill them in (Rob, Dec 21). */
  grid?: MinuteGrid | null;
};

export const LOG_COLUMNS =
  "id,source,title,benchmark_slug,daily20_date,activity_type,activity_name,distance_value,distance_unit,duration_seconds,score_display,score_seconds,score_rounds,score_reps,is_rx,notes,date,created_at";

// Your own workout ---------------------------------------------------------------------
// Pick movements and log sets, reps and weight (Rob, Dec 11 2026). Free: it records today's
// workout. Anything comparing across time (last time, PRs, charts) is premium, later.

/** One set. A timed movement (a plank) saves seconds instead of reps. */
export type ExerciseSet = { reps?: number | null; weight?: number | null; seconds?: number | null };
/** A movement in your own workout. slug is null for one typed by hand. */
export type Exercise = { slug: string | null; name: string; unit: "lb" | "kg"; timed?: boolean; sets: ExerciseSet[] };

export const MAX_EXERCISES = 30;
export const MAX_SETS = 20;

function num(n: number) {
  return String(Math.round(n * 10) / 10);
}

/** One set in words: "8 × 135 lb", "10 reps", "0:45", "0:45 × 20 lb". */
export function setText(s: ExerciseSet, ex: Pick<Exercise, "unit" | "timed">) {
  const w = s.weight ? `${num(s.weight)} ${ex.unit}` : "";
  if (ex.timed) {
    const t = s.seconds ? formatDuration(s.seconds) : "";
    return [t, w].filter(Boolean).join(" × ");
  }
  if (s.reps && w) return `${s.reps} × ${w}`;
  if (s.reps) return `${s.reps} reps`;
  return w;
}

/**
 * A movement's sets in one line, with repeats folded: "3 sets: 8 × 135 lb",
 * "8 × 135 lb, 6 × 145 lb", "2 sets: 10 reps". Sets left empty don't count.
 */
export function exerciseSummary(ex: Exercise) {
  const texts = ex.sets.map((s) => setText(s, ex)).filter(Boolean);
  if (!texts.length) return "Done";
  if (texts.every((t) => t === texts[0])) return texts.length === 1 ? texts[0] : `${texts.length} sets: ${texts[0]}`;
  // Fold runs of the same set: "8 × 135 lb ×2" reads badly, so say "2 sets of".
  const runs: { t: string; n: number }[] = [];
  for (const t of texts) {
    const last = runs.at(-1);
    if (last && last.t === t) last.n++;
    else runs.push({ t, n: 1 });
  }
  return runs.map((r) => (r.n > 1 ? `${r.n} sets of ${r.t}` : r.t)).join(", ");
}

/** "Goblet Squats + Push-Ups", or "Goblet Squats + 3 more", for an untitled workout. */
export function exercisesTitle(list: Pick<Exercise, "name">[]) {
  const names = list.map((e) => e.name.trim()).filter(Boolean);
  if (!names.length) return "Your workout";
  if (names.length <= 2) return names.join(" + ").slice(0, 120);
  return `${names[0]} + ${names.length - 1} more`.slice(0, 120);
}

/** Workout mode → how its score is typed. */
export function scoreKindFor(mode: string): ScoreKind {
  if (mode === "amrap") return "rounds";
  if (mode === "emom" || mode === "tabata" || mode === "stations") return "reps";
  return "time";
}

export const ACTIVITY_TYPES = [
  { value: "run", label: "Run" },
  { value: "walk", label: "Walk" },
  { value: "hike", label: "Hike" },
  { value: "road-bike", label: "Road Bike" },
  { value: "mountain-bike", label: "Mountain Bike" },
  // Rob, Dec 21: his rides are on an e-bike.
  { value: "e-mountain-bike", label: "E-Mountain Bike" },
  // "bike" is the original value; it now means a spin, air or stationary bike.
  { value: "bike", label: "Indoor Bike" },
  { value: "row", label: "Row" },
  { value: "swim", label: "Swim" },
  { value: "other", label: "Other" },
] as const;

export function activityLabel(type: string | null, name?: string | null) {
  if (type === "other" && name) return name;
  return ACTIVITY_TYPES.find((a) => a.value === type)?.label ?? "Activity";
}

/** "27:40" → 1660 seconds, "1:02:03" → 3723. A bare number is minutes: "45" → 2700. */
export function parseDuration(text: string): number | null {
  const t = text.trim();
  if (!t) return null;
  if (/^\d+(\.\d+)?$/.test(t)) return Math.round(Number(t) * 60);
  const parts = t.split(":");
  if (parts.length < 2 || parts.length > 3 || parts.some((p) => !/^\d+$/.test(p))) return null;
  const nums = parts.map(Number);
  const [h, m, s] = nums.length === 3 ? nums : [0, nums[0], nums[1]];
  if (s >= 60 || (nums.length === 3 && m >= 60)) return null;
  const total = h * 3600 + m * 60 + s;
  return total > 0 && total < 86400 ? total : null;
}

export function formatDuration(seconds: number) {
  const s = Math.max(0, Math.round(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}

export function roundsDisplay(rounds: number, reps: number) {
  return `${rounds} ${rounds === 1 ? "round" : "rounds"}${reps ? ` + ${reps} reps` : ""}`;
}

/** The one line shown for an entry in lists: "7:42 · Rx", "Run · 3 mi · 27:40", "Done". */
export function entrySummary(e: LogEntry) {
  if (e.source === "activity") {
    const bits: string[] = [];
    if (e.distance_value) bits.push(`${Number(e.distance_value)} ${e.distance_unit ?? "mi"}`);
    if (e.duration_seconds) bits.push(formatDuration(e.duration_seconds));
    return bits.join(" · ") || "Done";
  }
  if (e.source === "custom") {
    const list = e.exercises ?? [];
    const sets = list.reduce((n, x) => n + x.sets.filter((s) => setText(s, x)).length, 0);
    const bits = [`${list.length} ${list.length === 1 ? "movement" : "movements"}`];
    if (sets) bits.push(`${sets} ${sets === 1 ? "set" : "sets"}`);
    if (e.duration_seconds) bits.push(formatDuration(e.duration_seconds));
    return bits.join(" · ");
  }
  if (!e.score_display) return "Done";
  const [yes, no] = rxLabels(e.source);
  return `${e.score_display} · ${e.is_rx === false ? no : yes}`;
}

/**
 * The two choices for "did you do it as written". Library workouts list Rx weights, so
 * they get Rx and Scaled; the Daily 20 and WOD Builder workouts list no weights, so
 * there it is As written or Modified (Rob, Dec 2 2026).
 */
export function rxLabels(source: string | null | undefined): [string, string] {
  return source === "library" ? ["Rx", "Scaled"] : ["As written", "Modified"];
}

export function entryTitle(e: LogEntry) {
  if (e.source === "activity") return activityLabel(e.activity_type, e.activity_name);
  return e.title || (e.source === "daily20" ? "The Daily 20" : "Workout");
}

export function entryHref(e: LogEntry): string | null {
  if (e.source === "library" && e.benchmark_slug) return `/workouts/${e.benchmark_slug}`;
  if (e.source === "daily20" && e.daily20_date) return `/daily-wod/${e.daily20_date}`;
  if (e.source === "builder" && e.builder_query?.startsWith("video=")) return `/wods/${e.builder_query.slice(6)}`.replace(/\/([^/]+)$/, "/videos/$1");
  if (e.source === "builder" && e.builder_query) return `/wodbuilder?${e.builder_query}`;
  return null;
}

/** Best scored entry: fastest time, or most rounds then reps, or most reps. Unscored ones never count. */
export function bestEntry(entries: LogEntry[], kind: ScoreKind): LogEntry | null {
  let best: LogEntry | null = null;
  for (const e of entries) {
    if (kind === "time") {
      if (e.score_seconds == null) continue;
      if (!best || e.score_seconds < (best.score_seconds ?? Infinity)) best = e;
    } else if (kind === "rounds") {
      if (e.score_rounds == null) continue;
      const a = [Number(e.score_rounds), e.score_reps ?? 0];
      const b = best ? [Number(best.score_rounds), best.score_reps ?? 0] : null;
      if (!b || a[0] > b[0] || (a[0] === b[0] && a[1] > b[1])) best = e;
    } else {
      if (e.score_reps == null) continue;
      if (!best || e.score_reps > (best.score_reps ?? -1)) best = e;
    }
  }
  return best;
}

// Dates ------------------------------------------------------------------------------
// Days are plain "YYYY-MM-DD" strings in the person's own time zone.

export function localDay(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function addDays(day: string, n: number) {
  const [y, m, d] = day.split("-").map(Number);
  return localDay(new Date(y, m - 1, d + n));
}

/** Monday of the week the day is in. */
export function weekStart(day: string) {
  const [y, m, d] = day.split("-").map(Number);
  const dow = (new Date(y, m - 1, d).getDay() + 6) % 7; // Monday = 0
  return addDays(day, -dow);
}

export function shortDate(day: string) {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

export type Consistency = {
  /** Weeks in a row with at least one logged day. This week counts once it has one. */
  weekStreak: number;
  /** Days in a row, ending today (or yesterday, so the morning doesn't read 0). */
  dayStreak: number;
  thisWeek: { day: string; logged: boolean; isToday: boolean; future: boolean }[];
  daysThisMonth: number;
  daysThisYear: number;
  totalEntries: number;
};

export function consistency(entries: LogEntry[], today = localDay()): Consistency {
  const days = new Set(entries.map((e) => e.date));
  const weeks = new Set([...days].map(weekStart));

  let week = weekStart(today);
  if (!weeks.has(week)) week = addDays(week, -7); // a new week isn't a break yet
  let weekStreak = 0;
  while (weeks.has(week)) {
    weekStreak++;
    week = addDays(week, -7);
  }

  let day = days.has(today) ? today : addDays(today, -1);
  let dayStreak = 0;
  while (days.has(day)) {
    dayStreak++;
    day = addDays(day, -1);
  }

  const monday = weekStart(today);
  const thisWeek = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(monday, i);
    return { day: d, logged: days.has(d), isToday: d === today, future: d > today };
  });

  const month = today.slice(0, 7);
  const year = today.slice(0, 4);
  return {
    weekStreak,
    dayStreak,
    thisWeek,
    daysThisMonth: [...days].filter((d) => d.startsWith(month)).length,
    daysThisYear: [...days].filter((d) => d.startsWith(year)).length,
    totalEntries: entries.length,
  };
}

export type WeekActivity = {
  /** Monday of the week. */
  week: string;
  /** Days with anything logged. */
  days: number;
  /** Workouts and activities logged that week, every entry counted. */
  workouts: number;
  activities: number;
  /** The bar's two parts in days (they add up to `days`); a mixed day is split between them. */
  workoutDays: number;
  activityDays: number;
  /** activityDays split by kind of activity (activityKey), for the colored bars. */
  activityKinds: Record<string, number>;
};

/**
 * One key per kind of activity: the type for the built-in ones ("hike"), and the name for
 * your own ("other:peloton strength"), so every Peloton Strength shares a color.
 */
export function activityKey(type: string | null | undefined, name?: string | null) {
  if (type === "other") return `other:${(name ?? "").trim().toLowerCase()}`;
  return type || "other:";
}

/** Days trained in each of the last `count` weeks, oldest first, ending with this week. */
export function weeklyActivity(entries: LogEntry[], today = localDay(), count = 12): WeekActivity[] {
  // Each day trained fills one day of the bar. A day with both a workout and an activity
  // splits it by how many of each were logged, so the activity still shows (Rob, Dec 9:
  // a Peloton class on a Daily 20 day never showed blue).
  const perDay = new Map<string, { w: number; a: number; kinds: Record<string, number> }>();
  for (const e of entries) {
    const c = perDay.get(e.date) ?? { w: 0, a: 0, kinds: {} };
    if (e.source === "activity") {
      c.a++;
      const k = activityKey(e.activity_type, e.activity_name);
      c.kinds[k] = (c.kinds[k] ?? 0) + 1;
    } else c.w++;
    perDay.set(e.date, c);
  }
  const thisWeek = weekStart(today);
  return Array.from({ length: count }, (_, i) => {
    const week = addDays(thisWeek, -7 * (count - 1 - i));
    let days = 0, workouts = 0, activities = 0, workoutDays = 0, activityDays = 0;
    const activityKinds: Record<string, number> = {};
    for (let d = 0; d < 7; d++) {
      const c = perDay.get(addDays(week, d));
      if (!c) continue;
      days++;
      workouts += c.w;
      activities += c.a;
      workoutDays += c.w / (c.w + c.a);
      activityDays += c.a / (c.w + c.a);
      for (const [k, n] of Object.entries(c.kinds)) activityKinds[k] = (activityKinds[k] ?? 0) + n / (c.w + c.a);
    }
    return { week, days, workouts, activities, workoutDays, activityDays, activityKinds };
  });
}

/** Which workout an entry belongs to, for comparing scores. Activities and unlinked entries have none. */
function workoutKey(e: LogEntry): string | null {
  if (e.source === "library" && e.benchmark_slug) return `library:${e.benchmark_slug}`;
  if (e.source === "daily20" && e.daily20_date) return `daily20:${e.daily20_date}`;
  if (e.source === "builder" && e.builder_query) return `builder:${e.builder_query}`;
  return null;
}

/** How an entry was scored, read from the fields it filled in. */
function scoreKindOf(e: LogEntry): ScoreKind | null {
  if (e.score_seconds != null) return "time";
  if (e.score_rounds != null) return "rounds";
  if (e.score_reps != null) return "reps";
  return null;
}

/**
 * The ids of entries that are the best score for their workout, for the Best label in History.
 * Only where a workout has two or more scored entries, so a first try isn't labelled.
 */
export function bestEntryIds(entries: LogEntry[]): Set<string> {
  const groups = new Map<string, LogEntry[]>();
  for (const e of entries) {
    const key = workoutKey(e);
    const kind = scoreKindOf(e);
    if (!key || !kind) continue;
    const k = `${key}|${kind}`;
    groups.set(k, [...(groups.get(k) ?? []), e]);
  }
  const ids = new Set<string>();
  for (const [k, list] of groups) {
    if (list.length < 2) continue;
    const best = bestEntry(list, k.split("|").pop() as ScoreKind);
    if (best) ids.add(best.id);
  }
  return ids;
}

/**
 * An EMOM's minutes: rows sharing a `minute` number go together (two movements a minute,
 * Rob, Dec 9 2026); rows without one get a minute each, as before.
 */
export function emomGroups<T extends { minute?: number }>(rows: T[]): T[][] {
  if (!rows.some((r) => r.minute)) return rows.map((r) => [r]);
  const groups = new Map<number, T[]>();
  rows.forEach((r, i) => {
    const key = r.minute ?? 1000 + i;
    groups.set(key, [...(groups.get(key) ?? []), r]);
  });
  return [...groups.values()];
}

/** "Odd minutes" / "Even minutes" for two groups, else "Minute 1", "Minute 2"… */
export function emomGroupLabel(i: number, count: number) {
  if (count === 2) return i === 0 ? "Odd minutes" : "Even minutes";
  return `Minute ${i + 1}`;
}

/** An EMOM's minutes, per movement, for logging reps minute by minute. */
export type MinuteGrid = { name: string; target: number | null; minutes: number[]; unit?: "minute" | "round"; scoreBy?: "lowest"; range?: [number, number]; stationSeconds?: number }[];

/** Tabata: each movement gets 8 rounds of 20 seconds, one after another. Reps are max effort, so no target. */
export function tabataGrid(moves: { name: string }[], lowest = false): MinuteGrid | null {
  if (!moves.length || moves.length > 8) return null;
  return moves.map((m) => ({
    name: m.name,
    target: null,
    minutes: [1, 2, 3, 4, 5, 6, 7, 8],
    unit: "round" as const,
    // Classic Tabata scoring: each movement counts its lowest round.
    ...(lowest ? { scoreBy: "lowest" as const } : {}),
  }));
}

/** Stations: one box per station per round, max reps, added up. */
export function stationsGrid(moves: { name: string }[], rounds: number | null | undefined, seconds: number | null | undefined): MinuteGrid | null {
  const n = rounds && rounds > 0 && rounds <= 10 ? rounds : null;
  if (!moves.length || !n) return null;
  const list = Array.from({ length: n }, (_, i) => i + 1);
  return moves.map((m) => ({ name: m.name, target: null, minutes: list, unit: "round" as const, stationSeconds: seconds ?? 60 }));
}

/** The per-minute (EMOM) or per-round (Tabata) boxes for a workout's log, or null for one total. */
export function repGrid(
  format: string | null | undefined,
  moves: { name: string; reps: string | null | undefined; minute?: number }[],
  minutes: number | null,
  /** The workout's score line; "lowest round" there means classic Tabata scoring. */
  scoring?: string | null,
  /** Stations only. */
  stations?: { rounds?: number | null; seconds?: number | null },
): MinuteGrid | null {
  if (format === "stations") return stationsGrid(moves, stations?.rounds, stations?.seconds);
  if (format === "emom") return emomGrid(moves, minutes);
  if (format === "tabata") return tabataGrid(moves, /lowest/i.test(scoring ?? ""));
  return null;
}

/**
 * Which minutes each movement falls on in an EMOM that cycles through its movements
 * (minute 1 the first, minute 2 the second, …). Target is the plain number of reps,
 * or null when the line isn't one ("30 sec", "Max cal").
 */
export function emomGrid(moves: { name: string; reps: string | null | undefined; minute?: number }[], minutes: number | null): MinuteGrid | null {
  if (!minutes || minutes < 1 || minutes > 60 || !moves.length) return null;
  // Two movements in one minute share that minute's boxes (see emomGroups).
  const groups = emomGroups(moves);
  const groupOf = (m: (typeof moves)[number]) => groups.findIndex((g) => g.includes(m));
  return moves.map((m) => {
    const text = (m.reps ?? "").replace(/^Minute \d+:\s*/i, "").replace(/\s*reps?$/i, "").trim();
    const mins: number[] = [];
    for (let t = groupOf(m) + 1; t <= minutes; t += groups.length) mins.push(t);
    // A range ("3 to 8"): the boxes start at the low end.
    const range = text.match(/^(\d+)\s*to\s*(\d+)$/i);
    if (range) return { name: m.name, target: Number(range[1]), minutes: mins, range: [Number(range[1]), Number(range[2])] as [number, number] };
    return { name: m.name, target: /^\d+$/.test(text) ? Number(text) : null, minutes: mins };
  })
    // A timed hold ("30 sec plank") has no reps to count.
    .filter((m, i) => m.minutes.length && !(m.target == null && /\b\d+\s*(s|sec|secs|seconds?|min|mins|minutes?)\b/i.test(moves[i].reps ?? "")));
}

/**
 * One line per movement, kept in the note: "Dips: 9-9-7-5 (30)". Stopped early, the line ends
 * at the last minute done (no trail of zeros).
 */
export function breakdownLines(grid: MinuteGrid, cells: string[][], totals: number[], stoppedAt: number | null = null) {
  return grid.map((m, i) => {
    const done = (cells[i] ?? []).filter((_, j) => stoppedAt == null || (m.minutes[j] ?? 0) <= stoppedAt);
    return `${m.name}: ${(done.length ? done : ["0"]).map((c) => c || "0").join("-")} (${m.scoreBy === "lowest" ? "lowest " : ""}${totals[i]})`;
  });
}

/** A note's breakdown lines read back into boxes, and the note without them. */
export function splitBreakdown(note: string | null, grid: MinuteGrid): { note: string; cells: string[][] | null } {
  const lines = (note ?? "").split("\n");
  const cells: (string[] | null)[] = grid.map(() => null);
  const kept: string[] = [];
  for (const line of lines) {
    // The stopped-early line is written again on save from the choice it came from.
    if (/^Stopped after (minute|round) \d+ of \d+\.$/.test(line)) continue;
    const m = line.match(/^(.+): (\d+(?:-\d+)*) \((?:lowest )?\d+\)$/);
    const i = m ? grid.findIndex((g, k) => g.name === m[1] && !cells[k]) : -1;
    if (m && i >= 0) {
      const got = m[2].split("-");
      cells[i] = grid[i].minutes.map((_, j) => got[j] ?? "");
    } else kept.push(line);
  }
  const found = cells.some(Boolean);
  return { note: kept.join("\n").trim(), cells: found ? cells.map((c, i) => c ?? grid[i].minutes.map(() => "")) : null };
}

/** The last minute (or round) in a grid: the "Stopped early?" choices run up to it. */
export function gridLength(grid: MinuteGrid) {
  return Math.max(0, ...grid.flatMap((m) => m.minutes));
}

/**
 * Stopped early (Rob, Dec 21): boxes after the last minute done count as nothing, so nobody
 * has to clear each one. null = did it all.
 */
export function maskCells(grid: MinuteGrid, cells: string[][], stoppedAt: number | null) {
  if (stoppedAt == null) return cells;
  return cells.map((row, i) => row.map((c, j) => ((grid[i]?.minutes[j] ?? 0) > stoppedAt ? "" : c)));
}

/** "Stopped after minute 12", for the note. */
export function stoppedLine(grid: MinuteGrid, stoppedAt: number | null) {
  if (stoppedAt == null) return "";
  return `Stopped after ${grid[0]?.unit === "round" ? "round" : "minute"} ${stoppedAt} of ${gridLength(grid)}.`;
}
