import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WorkoutMode } from "@/components/WorkoutMode";
import { getDaily20, isDateString, todayEastern } from "@/lib/daily";
import { sessionFromDaily20 } from "@/lib/sessions";
import { gearSwapsFor } from "@/lib/gearSwaps";
import { movementLinker } from "@/lib/workouts";
import { withDemoVideos } from "@/lib/demoVideos";

export const metadata: Metadata = {
  title: "The Daily 20: workout mode",
  robots: { index: false, follow: false },
};

export default async function DailyGoPage({ searchParams }: PageProps<"/daily-wod/go">) {
  const { date: asked, warmup } = await searchParams;
  const today = todayEastern();
  const date = isDateString(asked) && asked <= today ? asked : today;
  const [wod, linkFor] = await Promise.all([getDaily20(date), movementLinker()]);
  if (!wod) notFound();
  const swaps = gearSwapsFor(wod.rows.map((r) => r.slug ?? linkFor(r.movement)));
  // Not offered again right after the warm-up ran.
  const warmupHref = warmup === "done" ? undefined : date === today ? "/daily-wod/warmup" : `/daily-wod/warmup?date=${date}`;
  return <WorkoutMode session={await withDemoVideos({ ...sessionFromDaily20(wod, date === today, swaps), warmupHref })} />;
}
