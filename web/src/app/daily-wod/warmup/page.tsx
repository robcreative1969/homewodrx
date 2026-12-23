import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WorkoutMode } from "@/components/WorkoutMode";
import { getDaily20, isDateString, todayEastern } from "@/lib/daily";
import { movementLinker } from "@/lib/workouts";
import { loadMovementPool } from "@/lib/movementPool";
import { dailyWarmup, WARMUP_SECONDS, warmupMinutes } from "@/lib/warmup";
import { withWarmupDetails } from "@/lib/warmupDetails";
import { shortDate } from "@/lib/log";

export const metadata: Metadata = {
  title: "The Daily 20: warm-up",
  robots: { index: false, follow: false },
};

/** Five minutes matched to the day's workout, then the Daily 20 timer (Rob, Dec 8 2026). */
export default async function DailyWarmupPage({ searchParams }: PageProps<"/daily-wod/warmup">) {
  const { date: asked } = await searchParams;
  const today = todayEastern();
  const date = isDateString(asked) && asked <= today ? asked : today;
  const [wod, linkFor, pool] = await Promise.all([getDaily20(date), movementLinker(), loadMovementPool()]);
  if (!wod) notFound();
  const groups = new Map(pool.map((m) => [m.slug, m.move?.group]));
  const moves = await withWarmupDetails(dailyWarmup(wod, linkFor, (slug) => groups.get(slug)));
  const isToday = date === today;
  return (
    <WorkoutMode
      session={{
        name: "Warm-up",
        subtitle: `${warmupMinutes(moves)} · then the Daily 20${isToday ? "" : ` for ${shortDate(date)}`}`,
        mode: "stations",
        minutes: null,
        rounds: 1,
        stationSeconds: WARMUP_SECONDS,
        restSeconds: 0,
        // The how-to line shows under each move on the timer too.
        rows: moves.map((m) => ({ name: m.name, reps: [""], scale: m.note, swap: m.tip, videoId: m.videoId, seconds: m.seconds })),
        backHref: isToday ? "/daily-wod" : `/daily-wod/${date}`,
        warmupThen: isToday ? "/daily-wod/go?warmup=done" : `/daily-wod/go?date=${date}&warmup=done`,
      }}
    />
  );
}
