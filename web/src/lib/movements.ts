import "server-only";
import { cache } from "react";
import { withDrafts } from "@/lib/draftMovements";
import { publicClient } from "@/lib/supabase/public";
import { listMachines } from "@/lib/machines";
import { listWorkouts, movementLinker } from "@/lib/workouts";

export type ScalingOption = { level: string; movement: string; notes?: string };
export type Fault = { mistake: string; fix: string };

export type Movement = {
  id: string;
  name: string;
  slug: string;
  category: string;
  body_area: string | null;
  equipment_category: string | null;
  muscles: string | null;
  description: string | null;
  tips: string[] | null;
  scaling_options: ScalingOption[];
  common_faults: Fault[];
  youtube_url: string | null;
  equipment: string[] | null;
  machine: { name: string; slug: string } | null;
};

// The Movements page filters on two things at once: where the movement works and what it
// needs (Rob, 2026-11-22). The old single "category" mixed both and is kept for reference only.
export const BODY_AREAS: Record<string, string> = {
  upper: "Upper Body",
  lower: "Lower Body",
  core: "Core",
  full: "Full Body",
  cardio: "Cardio",
};

/** Equipment filter groups, built from each movement's equipment group code. */
export const EQUIPMENT_GROUPS: { key: string; label: string; codes: string[] }[] = [
  { key: "bodyweight", label: "Bodyweight", codes: ["bodyweight"] },
  // Runs, sprints and treadmill work get their own filter (Rob, Dec 2 2026).
  { key: "running", label: "Running", codes: ["running", "treadmill"] },
  { key: "barbell", label: "Barbell", codes: ["barbell"] },
  { key: "dumbbell", label: "Dumbbell", codes: ["dumbbells", "dumbbell"] },
  { key: "kettlebell", label: "Kettlebell", codes: ["kettlebell"] },
  // Cable machine moves, lat pulldowns included, get their own filter (Rob, Dec 3 2026).
  { key: "cables", label: "Cables", codes: ["cable", "latpulldown"] },
  { key: "bar-rings", label: "Bar & Rings", codes: ["pullupbar", "rings", "dipbar", "rope"] },
  { key: "balls", label: "Med & Slam Balls", codes: ["slamball", "medicineball"] },
  { key: "bands", label: "Bands", codes: ["resistancebands"] },
  // Suspension trainer moves (Rob, Dec 13 2026).
  { key: "trx", label: "TRX", codes: ["trx"] },
  { key: "box-rope", label: "Box & Jump Rope", codes: ["box", "jumprope"] },
  { key: "machines", label: "Machines", codes: ["machine", "rower", "airbike", "skierg", "ghd"] },
  // Sandbag got its own filter when the sandbag movements were added (Rob, Dec 3 2026).
  { key: "sandbag", label: "Sandbag", codes: ["sandbag"] },
  // Mace and steel club moves work with either tool (Rob, Dec 24 2026).
  { key: "mace", label: "Mace / Steel Club", codes: ["mace"] },
  { key: "sled-ropes", label: "Sled & Battle Ropes", codes: ["sled", "battleropes"] },
];

export function equipmentGroup(code: string | null | undefined) {
  return EQUIPMENT_GROUPS.find((g) => g.codes.includes(code ?? "bodyweight")) ?? EQUIPMENT_GROUPS[0];
}

/**
 * Whether a movement belongs under an equipment filter. Machines also takes anything done on
 * one of the gym machines (treadmill runs, back extensions), whatever else it is filed under;
 * cable moves and sleds keep to their own filters (Rob, Dec 17 2026).
 */
export function inEquipmentGroup(m: { equipment_category: string | null; machine_id: string | null; slug: string }, key: string) {
  const own = equipmentGroup(m.equipment_category).key;
  return own === key || (key === "machines" && !!m.machine_id && !["cables", "sled-ropes"].includes(own) && m.slug !== "sled-drag");
}

export function bodyAreaLabel(area: string | null | undefined) {
  return (area && BODY_AREAS[area]) || "Movement";
}

/** Old links used ?category=<code>; turn them into the new filters. */
export function legacyMovementFilter(category: string): { area?: string; equipment?: string } {
  const areas: Record<string, string> = { push: "upper", lower: "lower", core: "core", cardio: "cardio", fullbody: "full" };
  const equipment: Record<string, string> = {
    barbell: "barbell", olympic: "barbell", dumbbell: "dumbbell", kettlebell: "kettlebell",
    gymnastics: "bar-rings", slamball: "balls", resistancebands: "bands", trx: "trx", latpulldown: "cables", cable: "cables", machine: "machines",
  };
  return { area: areas[category], equipment: equipment[category] };
}

// Two columns are stored as JSON text rather than JSON; read them safely.
function parseList<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[];
  if (typeof value !== "string" || !value.trim()) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export const listMovements = cache(async () => {
  const { data, error } = await publicClient()
    .from("movements")
    .select("id,name,slug,category,body_area,equipment_category,muscles,youtube_url,machine_id")
    .order("name");
  if (error) throw new Error(`Could not load movements: ${error.message}`);
  return withDrafts(data).sort((a, b) => a.name.localeCompare(b.name)) as (Pick<Movement, "id" | "name" | "slug" | "category" | "body_area" | "equipment_category" | "muscles" | "youtube_url"> & { machine_id: string | null })[];
});

/**
 * The same movement at a set distance, for calories or in intervals. These stay separate
 * entries, since workouts and the Daily 20 ask for them by name, but they share the main
 * movement's page instead of repeating it (Rob, Dec 17 2026).
 */
const PART_OF: Record<string, string> = {
  "500m-row": "rowing",
  "1000m-row": "rowing",
  "row-for-calories": "rowing",
  "air-bike-calories": "air-bike",
  "air-bike-intervals": "air-bike",
  "echo-bike": "air-bike",
};

/** The entries covered on this movement's page ("500m Row" on Rowing). */
export const partsOf = (slug: string) => Object.keys(PART_OF).filter((s) => PART_OF[s] === slug);

/**
 * Where each movement's page lives. A machine that does only one movement shares one page with
 * it, at /machines/<slug> (Rob, Dec 14 2026: the two pages said the same thing). Movements that
 * need no machine (Nordic curls, reverse hypers) keep their own page even when one is linked.
 */
export const movementPages = cache(async () => {
  const [movements, machines] = await Promise.all([listMovements(), listMachines()]);
  const count = new Map<string, number>();
  for (const m of movements) if (m.machine_id && !PART_OF[m.slug]) count.set(m.machine_id, (count.get(m.machine_id) ?? 0) + 1);
  const machineSlug = new Map(machines.map((m) => [m.id, m.slug]));
  const machineName = new Map(machines.map((m) => [m.id, m.name]));
  const shared = new Map<string, string>();
  for (const m of movements) {
    if (!m.machine_id || PART_OF[m.slug] || count.get(m.machine_id) !== 1 || (m.equipment_category ?? "bodyweight") === "bodyweight") continue;
    const slug = machineSlug.get(m.machine_id);
    if (slug) shared.set(m.slug, slug);
  }
  const hrefFor = (slug: string) => {
    const main = PART_OF[slug] ?? slug;
    return shared.has(main) ? `/machines/${shared.get(main)}` : `/movements/${main}`;
  };
  return {
    /** The machine page this movement shares, or null when it has its own page. */
    machineFor: (slug: string) => shared.get(slug) ?? null,
    hrefFor,
    /** Whether this movement's page is at its own address. */
    ownPage: (slug: string) => hrefFor(slug) === `/movements/${slug}`,
    /** Covered on another movement's page, so lists leave it out. */
    isPart: (slug: string) => slug in PART_OF,
    /** The machine a movement is done on, when its name doesn't already say so. */
    machineNote: (m: { name: string; machine_id: string | null }) => {
      const on = m.machine_id ? machineName.get(m.machine_id) : null;
      const plain = (s: string) => s.toLowerCase().replace(/ machine$/, "").replace(/[^a-z0-9]+/g, "");
      return on && !plain(on).includes(plain(m.name)) && !plain(m.name).includes(plain(on)) ? on : null;
    },
    machineName: (id: string | null) => (id ? (machineName.get(id) ?? null) : null),
    /** Machines whose page is their one movement's page. */
    sharedMachines: new Set(shared.values()),
  };
});

export const getMovement = cache(async (slug: string): Promise<Movement | null> => {
  const { data: found, error } = await publicClient()
    .from("movements")
    .select("id,name,slug,category,body_area,equipment_category,muscles,description,tips,scaling_options,common_faults,youtube_url,equipment,machine:machines(name,slug)")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error(`Could not load movement ${slug}: ${error.message}`);
  const data = withDrafts(found ? [found] : [], (d) => d.slug === slug)[0];
  if (!data) return null;
  const machine = Array.isArray(data.machine) ? (data.machine[0] ?? null) : (data.machine ?? null);
  return {
    ...data,
    machine,
    scaling_options: parseList<ScalingOption>(data.scaling_options),
    common_faults: parseList<Fault>(data.common_faults),
  } as Movement;
});

/** Benchmark workouts that include this movement, under any of its spellings. */
export async function workoutsWithMovement(slug: string) {
  const slugs = new Set([slug, ...partsOf(slug)]);
  const [all, linkFor] = await Promise.all([listWorkouts(), movementLinker()]);
  return all.filter((w) => (w.movements ?? []).some((m) => slugs.has(m.slug ?? linkFor(m.name) ?? "")));
}

const LEVEL_LABEL: Record<string, string> = {
  beginner: "Beginner",
  scaled: "Scaled",
  rx: "Rx",
  advanced: "Advanced",
};

export function scalingLevelLabel(level: string) {
  return LEVEL_LABEL[level.toLowerCase()] ?? level;
}
