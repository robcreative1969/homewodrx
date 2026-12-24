import "server-only";
import { cache } from "react";
import { withDrafts } from "@/lib/draftMovements";
import { publicClient } from "@/lib/supabase/public";

// Body maps: each movement's muscles as one short list of groups, main and secondary
// (migration 2026-12-01_movement_muscle_groups.sql). Plain names only on the site.

export const MUSCLE_GROUPS = [
  ["shoulders", "Shoulders"],
  ["chest", "Chest"],
  ["biceps", "Biceps"],
  ["triceps", "Triceps"],
  ["forearms", "Forearms & grip"],
  ["core", "Abs & core"],
  ["upper-back", "Upper back"],
  ["lats", "Lats"],
  ["lower-back", "Lower back"],
  ["glutes", "Glutes & hips"],
  ["hip-flexors", "Hip flexors"],
  ["quads", "Quads"],
  ["hamstrings", "Hamstrings"],
  ["calves", "Calves"],
  ["neck", "Neck"],
] as const;

export type MuscleGroup = (typeof MUSCLE_GROUPS)[number][0];
/** strengthens: stretches only, the muscles a stretch also works (Bridge Pose, Warrior I…). */
export type MuscleMap = { main: MuscleGroup[]; secondary: MuscleGroup[]; conditioning: boolean; strengthens?: MuscleGroup[] };

const ORDER = new Map<string, number>(MUSCLE_GROUPS.map(([g], i) => [g, i]));
const LABEL = new Map<string, string>(MUSCLE_GROUPS);
export const muscleLabel = (g: string) => LABEL.get(g) ?? g;

const tidy = (list: string[] | null | undefined) =>
  [...new Set((list ?? []).filter((g) => ORDER.has(g)))].sort((a, b) => ORDER.get(a)! - ORDER.get(b)!) as MuscleGroup[];

/** Every movement's groups by slug. Empty until the migration has run, so the maps simply don't show. */
export const muscleIndex = cache(async (): Promise<Map<string, MuscleMap>> => {
  const { data, error } = await publicClient().from("movements").select("slug,muscle_main,muscle_secondary,conditioning");
  if (error || !data) return new Map();
  return new Map(
    (withDrafts(data) as { slug: string; muscle_main: string[] | null; muscle_secondary: string[] | null; conditioning: boolean | null }[]).map((m) => [
      m.slug,
      { main: tidy(m.muscle_main), secondary: tidy(m.muscle_secondary), conditioning: !!m.conditioning },
    ]),
  );
});

/** Every stretch's groups by slug (migration 2026-12-01_stretch_muscle_groups.sql). */
export const stretchIndex = cache(async (): Promise<Map<string, MuscleMap>> => {
  // muscle_strengthens arrives with a later migration; read without it until then.
  let { data, error } = await publicClient().from("stretches").select("slug,muscle_main,muscle_secondary,muscle_strengthens");
  if (error) ({ data, error } = await publicClient().from("stretches").select("slug,muscle_main,muscle_secondary"));
  if (error || !data) return new Map();
  return new Map(
    (data as { slug: string; muscle_main: string[] | null; muscle_secondary: string[] | null; muscle_strengthens?: string[] | null }[]).map((s) => [
      s.slug,
      { main: tidy(s.muscle_main), secondary: tidy(s.muscle_secondary), conditioning: false, strengthens: tidy(s.muscle_strengthens) },
    ]),
  );
});

/** A whole stretch routine's map, combined the same way as a workout's. */
export async function routineMuscles(slugs: (string | null | undefined)[]): Promise<MuscleMap | null> {
  return combine(await stretchIndex(), slugs);
}

/**
 * A whole workout's map: a group is main if any movement works it as main, otherwise
 * secondary if any lists it. Conditioning if most of the movements are.
 */
export async function workoutMuscles(slugs: (string | null | undefined)[]): Promise<MuscleMap | null> {
  return combine(await muscleIndex(), slugs);
}

function combine(index: Map<string, MuscleMap>, slugs: (string | null | undefined)[]): MuscleMap | null {
  const maps = slugs.map((s) => (s ? index.get(s) : undefined)).filter((m): m is MuscleMap => !!m && m.main.length > 0);
  if (!maps.length) return null;
  const main = tidy(maps.flatMap((m) => m.main));
  const secondary = tidy(maps.flatMap((m) => m.secondary)).filter((g) => !main.includes(g));
  const strengthens = tidy(maps.flatMap((m) => m.strengthens ?? []));
  return { main, secondary, conditioning: maps.filter((m) => m.conditioning).length * 2 >= maps.length, strengthens };
}

/** "Glutes & hips, Hamstrings" for list cards: the main groups in plain words. */
export function mainMuscles(map: MuscleMap | undefined | null) {
  return map?.main.length ? map.main.map(muscleLabel).join(", ") : null;
}
