import "server-only";
import { cache } from "react";
import { BUILDER_MOVES, type PoolMovement } from "@/lib/generator";
import { GROUP_OF, patternOf } from "@/lib/movementPatterns";
import { withDrafts } from "@/lib/draftMovements";
import { publicClient } from "@/lib/supabase/public";

/**
 * Movements the generator may use (movements.daily_wod_eligible), in a fixed order so
 * a seed always gives the same workout.
 */
export const loadMovementPool = cache(() => load(false));

/** The same list plus the bench, rack and sandbag moves, which only the WOD Builder uses. */
export const loadBuilderPool = cache(() => load(true));

async function load(forBuilder: boolean): Promise<PoolMovement[]> {
  const query = publicClient()
    .from("movements")
    .select("name, slug, equipment_category, tags, movement_pattern, tabata_suitable, timed, wod_tip, beginner_reps, intermediate_reps, advanced_reps")
    .order("name");
  const { data, error } = await (forBuilder
    ? query.or(`daily_wod_eligible.eq.true,slug.in.(${Object.keys(BUILDER_MOVES).join(",")})`)
    : query.eq("daily_wod_eligible", true));
  if (error) throw new Error(`Could not load movements for the generator: ${error.message}`);
  return withDrafts(data, (d) => d.daily_wod_eligible).map((m) => {
    const builder = BUILDER_MOVES[m.slug];
    const { pattern, family, tier } = patternOf(m.slug, m.movement_pattern);
    return {
      name: m.name,
      slug: m.slug,
      // Some tips were saved with escape codes as text ("\\u2014"); show the real characters.
      tip: builder?.tip ?? (m.wod_tip ?? "").replace(/\\u([0-9a-fA-F]{4})/g, (_: string, h: string) => String.fromCharCode(parseInt(h, 16))),
      equipment: m.equipment_category || "bodyweight",
      tags: m.tags ?? [],
      pattern: m.movement_pattern ?? null,
      tabata: !!m.tabata_suitable,
      timed: !!m.timed,
      reps: builder?.reps ?? { beginner: m.beginner_reps, intermediate: m.intermediate_reps, advanced: m.advanced_reps },
      move: { pattern, group: GROUP_OF[pattern], family, tier },
    };
  });
}
