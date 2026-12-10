import "server-only";
import type { Session } from "@/lib/session";
import { movementLinker } from "@/lib/workouts";
import { loadMovementPool } from "@/lib/movementPool";
import { isWarmupGroup, warmupFor, WARMUP_SECONDS } from "@/lib/warmup";
import { withWarmupDetails } from "@/lib/warmupDetails";

/** A steady number from text, so the same workout always gets the same warm-up. */
function seedOf(text: string) {
  let h = 0;
  for (const c of text) h = (h * 31 + c.charCodeAt(0)) | 0;
  return Math.abs(h);
}

/**
 * The 5-minute warm-up for any workout the timer runs: library workouts, WOD Builder
 * workouts and saved ones, like the Daily 20's (Rob, Dec 9 2026: "yes" to warm-ups beyond
 * the Daily 20). It runs as a timer, then opens `then`: the workout's own timer.
 */
export async function warmupSessionFor(workout: Session, then: string, seed: string): Promise<Session> {
  const [linkFor, pool] = await Promise.all([movementLinker(), loadMovementPool()]);
  const groups = new Map(pool.map((m) => [m.slug, m.move?.group]));
  const rows = workout.rows
    .map((r) => r.name.replace(/^Minute \d+:\s*/, "").trim())
    .filter((name) => name && !/^rest\b/i.test(name));
  const moves = await withWarmupDetails(
    warmupFor(
      rows.map((name) => {
        const slug = linkFor(name);
        const g = slug ? groups.get(slug) : undefined;
        return { slug, name, group: isWarmupGroup(g) ? g : undefined };
      }),
      true,
      seedOf(seed),
    ),
  );
  return {
    name: "Warm-up",
    subtitle: `${Math.round((moves.length * WARMUP_SECONDS) / 60)} min · then ${workout.name}`,
    mode: "stations",
    minutes: null,
    rounds: 1,
    stationSeconds: WARMUP_SECONDS,
    restSeconds: 0,
    rows: moves.map((m) => ({ name: m.name, reps: [""], scale: m.note, swap: m.tip, videoId: m.videoId })),
    backHref: then,
    warmupThen: then,
  };
}
