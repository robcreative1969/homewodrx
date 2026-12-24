import { STATION_SECONDS, SUPPORT_GEAR, type Focus, type Format, type GeneratorOptions, type Level } from "@/lib/generator";

// The WOD Builder's choices. A built workout lives in its link:
// /wodbuilder?eq=kettlebell,pullupbar&focus=full-body&fmt=amrap&lvl=intermediate&t=20&seed=123456&v=2
// (v=2: the current picker; links without v keep the original one, see GeneratorOptions.version)
// Gear collections add gear=kettlebell (v=4 on): at least half the movements use that gear.

// Adding gear here? Also add it to the profiles.profile_equipment_valid check in the database,
// or saving it in "Your gear" fails (see 20261224_mace_and_tyson.sql).
export const EQUIPMENT = [
  { code: "pullupbar", label: "Pull-Up Bar" },
  { code: "kettlebell", label: "Kettlebell" },
  { code: "dumbbells", label: "Dumbbells" },
  { code: "barbell", label: "Barbell" },
  { code: "bench", label: "Bench" },
  { code: "rack", label: "Squat Rack" },
  { code: "resistancebands", label: "Bands" },
  { code: "jumprope", label: "Jump Rope" },
  { code: "box", label: "Plyo Box" },
  { code: "medicineball", label: "Med Ball" },
  { code: "rings", label: "Rings" },
  { code: "trx", label: "TRX" },
  { code: "slamball", label: "Slam Ball" },
  { code: "sandbag", label: "Sandbag" },
  { code: "mace", label: "Mace / Steel Club" },
  { code: "running", label: "Running Space" },
  { code: "treadmill", label: "Treadmill" },
  { code: "rower", label: "Rower" },
  { code: "airbike", label: "Air Bike" },
] as const;

export const FOCUSES: { code: Focus; label: string }[] = [
  { code: "full-body", label: "Full Body" },
  { code: "upper-body", label: "Upper Body" },
  { code: "lower-body", label: "Lower Body" },
  { code: "core", label: "Core" },
  { code: "cardio", label: "Conditioning" },
];

export const FORMATS: { code: Format | "any"; label: string }[] = [
  { code: "any", label: "Surprise me" },
  { code: "amrap", label: "AMRAP" },
  { code: "emom", label: "EMOM" },
  { code: "fortime", label: "For Time" },
  { code: "circuit", label: "Circuit" },
  { code: "tabata", label: "Tabata" },
  { code: "stations", label: "Stations" },
];

/** Station lengths for a Stations workout (link: st=30|45|60). */
export const STATION_CHOICES = STATION_SECONDS.map((s) => ({ seconds: s, label: s === 60 ? "1 min" : `${s} sec` }));

export const LEVELS: { code: Level; label: string }[] = [
  { code: "beginner", label: "Beginner" },
  { code: "intermediate", label: "Intermediate" },
  { code: "advanced", label: "Advanced" },
];

// Rob's decision (REBUILD-PLAN.md §7): 10, 20, 30, 45 and 60 minutes.
export const MINUTES = [10, 20, 30, 45, 60] as const;

const EQUIPMENT_LABELS: Record<string, string> = {
  ...Object.fromEntries(EQUIPMENT.map((e) => [e.code, e.label])),
  dumbbell: "Dumbbells",
  assaultbike: "Air Bike",
  dipbar: "Dip Bars",
  rope: "Climbing Rope",
  sled: "Sled",
  battleropes: "Battle Ropes",
};

export function equipmentLabel(code: string) {
  return EQUIPMENT_LABELS[code] ?? code;
}

export type BuilderParams = GeneratorOptions & { seed: number | null; version: 1 | 2 | 3 | 4 | 5 };

type Search = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
// The form sends ?eq=a&eq=b; shared links use ?eq=a,b. Accept both.
const list = (v: string | string[] | undefined) => (Array.isArray(v) ? v : v ? [v] : []).flatMap((x) => x.split(","));

/** Reads builder choices from the link; anything unknown falls back to a sensible default. */
export function parseBuilderParams(sp: Search): BuilderParams | null {
  if (first(sp.t) === undefined && first(sp.eq) === undefined) return null;
  const known = new Set<string>(EQUIPMENT.map((e) => e.code));
  const equipment = ["bodyweight", ...list(sp.eq).filter((c) => known.has(c))];
  const focusCodes = new Set(FOCUSES.map((f) => f.code));
  let focus = list(sp.focus).filter((f): f is Focus => focusCodes.has(f as Focus));
  // Specific focuses win over Full Body when both arrive (e.g. without JavaScript).
  focus = focus.filter((f) => f !== "full-body");
  if (!focus.length) focus = ["full-body"];
  const fmt = first(sp.fmt);
  const format = FORMATS.some((f) => f.code === fmt) ? (fmt as Format | "any") : "any";
  const lvl = first(sp.lvl);
  const level = LEVELS.some((l) => l.code === lvl) ? (lvl as Level) : "intermediate";
  const t = Number(first(sp.t));
  const minutes = (MINUTES as readonly number[]).includes(t) ? t : 20;
  const seedRaw = Number(first(sp.seed));
  const seed = Number.isInteger(seedRaw) && seedRaw > 0 ? seedRaw : null;
  const tab = first(sp.tab) === "rotating" ? "rotating" : "sequential";
  // Links made before v=2 keep the original picker (see GeneratorOptions.version).
  // v=3 (Dec 9 2026): bigger EMOM sets. Everything else is the same as v=2.
  const v = first(sp.v);
  // v=4 (Dec 11 2026): every chosen piece of gear is used, and gear=… makes it the point.
  // v=5 (Dec 22 2026): two or three pieces of gear from a long list, and lower reps.
  const version = v === "5" ? 5 : v === "4" ? 4 : v === "3" ? 3 : v === "2" ? 2 : 1;
  // A gear collection's link: that gear is ticked too, so the chip shows it.
  const g = first(sp.gear);
  const gear = g && known.has(g) && !SUPPORT_GEAR.includes(g) ? g : undefined;
  if (gear && !equipment.includes(gear)) equipment.push(gear);
  const st = Number(first(sp.st));
  const stationSeconds = (STATION_SECONDS as readonly number[]).includes(st) ? st : 60;
  return { equipment, focus, format, level, minutes, seed, tabataStructure: tab, stationSeconds, version, ...(gear ? { gear } : {}) };
}

/** The query string for a set of choices (without leading "?"). */
export function builderQuery(p: BuilderParams, seed: number | null = p.seed) {
  const q = new URLSearchParams();
  const eq = p.equipment.filter((e) => e !== "bodyweight");
  if (eq.length) q.set("eq", eq.join(","));
  if (p.gear) q.set("gear", p.gear);
  q.set("focus", p.focus.join(","));
  q.set("fmt", p.format);
  q.set("lvl", p.level);
  q.set("t", String(p.minutes));
  if (p.format === "tabata" && p.tabataStructure === "rotating") q.set("tab", "rotating");
  if (p.format === "stations") q.set("st", String(p.stationSeconds ?? 60));
  if (seed) q.set("seed", String(seed));
  if (seed && p.version >= 2) q.set("v", String(p.version));
  return q.toString().replace(/%2C/g, ",");
}

export function newSeed() {
  return Math.floor(Math.random() * 2_000_000_000) + 1;
}
