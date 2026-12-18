import type { Metadata } from "next";
import { WorkoutMode } from "@/components/WorkoutMode";
import { withDemoVideos } from "@/lib/demoVideos";
import { firstWorkoutSession } from "@/lib/firstWorkout";

export const revalidate = 3600;

export const metadata: Metadata = { title: "First Workout: workout mode", robots: { index: false, follow: false } };

export default async function FirstWorkoutGoPage() {
  return <WorkoutMode session={await withDemoVideos(firstWorkoutSession())} />;
}
