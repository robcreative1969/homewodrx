import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WorkoutMode } from "@/components/WorkoutMode";
import { builderQuery, parseBuilderParams } from "@/lib/builderOptions";
import { generateWorkout } from "@/lib/generator";
import { loadMovementPool } from "@/lib/movementPool";
import { sessionFromGenerated } from "@/lib/sessions";
import { withDemoVideos } from "@/lib/demoVideos";
import { warmupSessionFor } from "@/lib/warmupSession";

export const metadata: Metadata = {
  title: "WOD Builder: workout mode",
  robots: { index: false, follow: false },
};

export default async function BuilderGoPage({ searchParams }: PageProps<"/wodbuilder/go">) {
  const asked = await searchParams;
  const params = parseBuilderParams(asked);
  if (!params?.seed) notFound();
  const workout = generateWorkout(await loadMovementPool(), params, params.seed);
  if (!workout) notFound();
  const query = builderQuery(params);
  const session = sessionFromGenerated(workout, `/wodbuilder?${query}`, query);
  const go = `/wodbuilder/go?${query}`;
  if (asked.warmup === "1") return <WorkoutMode key="warmup" session={await warmupSessionFor(session, `${go}&warmup=done`, query)} />;
  return <WorkoutMode key="workout" session={await withDemoVideos({ ...session, warmupHref: asked.warmup === "done" ? undefined : `${go}&warmup=1` })} />;
}
