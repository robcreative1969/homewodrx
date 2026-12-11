import type { ReactNode } from "react";
import Link from "next/link";

// Features and benefits, not how-to steps (Rob, Nov 29). Only features that exist today;
// add a row when a new account feature ships.
export const FREE_ACCOUNT_FEATURES: { title: string; text: ReactNode }[] = [
  { title: "Log every workout", text: "From the WOD to your own sets and reps to your weekend run, log it all." },
  { title: "Chase your PRs", text: "See your past scores on every workout and know the number to beat." },
  { title: "Build consistency", text: "See the days you trained at a glance, and keep your streak going week after week." },
  { title: "Save your favorites", text: "Keep the workouts you love ready for next time." },
  { title: "Built around your gear", text: "Enter your equipment and unit preferences to build workouts tailored to you." },
  {
    title: "Challenges and badges",
    text: (
      <>
        Take on challenges like{" "}
        <Link href="/challenge" className="font-semibold text-accent-text">The December Challenge</Link> and earn
        badges along the way.
      </>
    ),
  },
];
