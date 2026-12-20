import { activityKey, activityLabel, type LogEntry } from "@/lib/log";

/**
 * Colors for runs, rides and other activities (Rob, Dec 20: "instead of all other activities
 * being blue, the user can assign different colors"). Workouts keep the red accent; these
 * seven never use it. Each has a light and a dark shade in globals.css (--act-<id>), checked
 * for contrast on both surfaces. Names always appear beside the color, so nobody has to tell
 * two colors apart to read the chart.
 */
export const ACTIVITY_COLORS = [
  { id: "blue", label: "Blue" },
  { id: "green", label: "Green" },
  { id: "gold", label: "Gold" },
  { id: "purple", label: "Purple" },
  { id: "pink", label: "Pink" },
  { id: "teal", label: "Teal" },
  { id: "slate", label: "Slate" },
] as const;

export type ActivityColor = (typeof ACTIVITY_COLORS)[number]["id"];

const IDS = new Set<string>(ACTIVITY_COLORS.map((c) => c.id));

export function isActivityColor(v: unknown): v is ActivityColor {
  return typeof v === "string" && IDS.has(v);
}

/** CSS color for a color id, following light or dark mode. */
export function colorVar(id: ActivityColor) {
  return `var(--act-${id})`;
}

/** Saved on the profile: colors picked, and the person's own named activities. */
export type ActivityPrefs = {
  /** Activity key → color id. */
  colors: Record<string, ActivityColor>;
  /** Your own activities ("Peloton Strength"), offered as buttons when logging. */
  mine: string[];
};

export const EMPTY_ACTIVITY_PREFS: ActivityPrefs = { colors: {}, mine: [] };
export const MAX_MINE = 12;

export function activityPrefsFromRow(row: { activity_colors?: unknown; my_activities?: unknown } | null | undefined): ActivityPrefs {
  const colors: Record<string, ActivityColor> = {};
  const raw = row?.activity_colors;
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    for (const [k, v] of Object.entries(raw as Record<string, unknown>)) if (isActivityColor(v)) colors[k] = v;
  }
  const mine = Array.isArray(row?.my_activities)
    ? (row.my_activities as unknown[]).filter((n): n is string => typeof n === "string" && n.trim().length > 0).map((n) => n.trim().slice(0, 60)).slice(0, MAX_MINE)
    : [];
  return { colors, mine };
}

export { activityKey };

export function entryActivityKey(e: Pick<LogEntry, "activity_type" | "activity_name">) {
  return activityKey(e.activity_type, e.activity_name);
}

export function keyLabel(key: string, entries?: LogEntry[]) {
  if (key.startsWith("other:")) {
    const hit = entries?.find((e) => e.source === "activity" && entryActivityKey(e) === key);
    return hit ? activityLabel(hit.activity_type, hit.activity_name) : key.slice(6) || "Other";
  }
  return activityLabel(key);
}

/**
 * The color each activity gets: the one picked, otherwise the next one not yet taken, in the
 * order activities were first logged (oldest first), so colors don't shift as you log more.
 */
export function colorMap(entries: LogEntry[], prefs: ActivityPrefs): Map<string, ActivityColor> {
  const map = new Map<string, ActivityColor>(Object.entries(prefs.colors));
  const taken = new Set<string>(map.values());
  const order: string[] = [];
  const seen = new Set<string>();
  const push = (k: string) => {
    if (!seen.has(k)) {
      seen.add(k);
      order.push(k);
    }
  };
  // entries arrive newest first; walk them oldest first.
  for (let i = entries.length - 1; i >= 0; i--) if (entries[i].source === "activity") push(entryActivityKey(entries[i]));
  for (const n of prefs.mine) push(activityKey("other", n));
  let next = 0;
  for (const k of order) {
    if (map.has(k)) continue;
    const free = ACTIVITY_COLORS.find((c) => !taken.has(c.id));
    const id = free ? free.id : ACTIVITY_COLORS[next++ % ACTIVITY_COLORS.length].id;
    map.set(k, id);
    taken.add(id);
  }
  return map;
}

/** The color a new key would get if nothing is picked: the first one not in use. */
export function firstFree(map: Map<string, ActivityColor>): ActivityColor {
  const used = new Set(map.values());
  return ACTIVITY_COLORS.find((c) => !used.has(c.id))?.id ?? "blue";
}
