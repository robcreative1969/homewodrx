import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WorkoutMode } from "@/components/WorkoutMode";
import { sessionFromBenchmark } from "@/lib/sessions";
import { getWorkout } from "@/lib/workouts";
import { withDemoVideos } from "@/lib/demoVideos";
import { warmupSessionFor } from "@/lib/warmupSession";

export const revalidate = 3600;

export async function generateMetadata({ params }: PageProps<"/workouts/[slug]/go">): Promise<Metadata> {
  const { slug } = await params;
  const w = await getWorkout(slug);
  return { title: w ? `${w.name}: workout mode` : "Workout mode", robots: { index: false, follow: false } };
}

export default async function WorkoutGoPage({ params, searchParams }: PageProps<"/workouts/[slug]/go">) {
  const [{ slug }, { warmup }] = await Promise.all([params, searchParams]);
  const w = await getWorkout(slug);
  if (!w) notFound();
  const session = sessionFromBenchmark(w);
  const go = `/workouts/${slug}/go`;
  if (warmup === "1") return <WorkoutMode key="warmup" session={await warmupSessionFor(session, `${go}?warmup=done`, slug)} />;
  return <WorkoutMode key="workout" session={await withDemoVideos({ ...session, warmupHref: warmup === "done" ? undefined : `${go}?warmup=1` })} />;
}
