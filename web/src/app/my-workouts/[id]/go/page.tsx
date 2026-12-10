import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { WorkoutMode } from "@/components/WorkoutMode";
import { getSavedBuilder } from "@/lib/savedServer";
import { sessionFromGenerated } from "@/lib/sessions";
import { withDemoVideos } from "@/lib/demoVideos";
import { warmupSessionFor } from "@/lib/warmupSession";

export const metadata: Metadata = { title: "Your workout: workout mode", robots: { index: false, follow: false } };

export default async function SavedBuilderGoPage({ params, searchParams }: PageProps<"/my-workouts/[id]/go">) {
  const [{ id }, { warmup }] = await Promise.all([params, searchParams]);
  const { user, saved, workout } = await getSavedBuilder(id);
  if (!user) redirect(`/login?next=${encodeURIComponent(`/my-workouts/${id}/go`)}`);
  if (!saved || !workout) notFound();
  const session = sessionFromGenerated(workout, `/my-workouts/${saved.id}`, saved.ref);
  const go = `/my-workouts/${saved.id}/go`;
  if (warmup === "1") return <WorkoutMode key="warmup" session={await warmupSessionFor(session, `${go}?warmup=done`, saved.ref)} />;
  return <WorkoutMode key="workout" session={await withDemoVideos({ ...session, warmupHref: warmup === "done" ? undefined : `${go}?warmup=1` })} />;
}
