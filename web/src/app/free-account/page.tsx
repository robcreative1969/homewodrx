import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/Card";
import { primaryButton, secondaryButton } from "@/components/account/ui";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Free account",
  description:
    "What a free HomeWODRx account adds: log your workouts, see your best, track your history and streak, save workouts, set your gear and earn challenge badges.",
  alternates: { canonical: "https://homewodrx.com/free-account" },
};

// Only features that exist today. Add a row here when a new account feature ships.
const FEATURES: { title: string; text: string }[] = [
  {
    title: "Log any workout",
    text: "Tap Mark as done on a workout, The Daily 20 or a WOD Builder workout. Add your time or reps, Rx or Scaled, and a note if you like.",
  },
  {
    title: "See your best",
    text: "The next time you do a workout, your past scores and your best are right there.",
  },
  {
    title: "Log runs, rides and more",
    text: "Add a run, walk, bike, row, swim or hike, with a distance or time.",
  },
  {
    title: "Your history and streak",
    text: "A calendar of the days you trained, and how many weeks in a row you've kept it up.",
  },
  {
    title: "Save workouts",
    text: "Keep the workouts you want to come back to in one list. Name your WOD Builder workouts.",
  },
  {
    title: "Your gear and units",
    text: "Pick your equipment once and the WOD Builder starts with it. Choose lb or kg, miles or kilometers.",
  },
  {
    title: "Challenges and badges",
    text: "Earn badges in The December Challenge and keep them in Accomplishments.",
  },
  {
    title: "Private to you",
    text: "Your results, history and saved workouts are only visible to you.",
  },
];

export default async function FreeAccountPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const actions = user ? (
    <div className="flex flex-col gap-2 sm:flex-row">
      <Link href="/history" className={primaryButton}>Your history</Link>
      <Link href="/me" className={secondaryButton}>Your account</Link>
    </div>
  ) : (
    <div className="flex flex-col gap-2 sm:flex-row">
      <Link href="/signup" className={primaryButton}>Create a free account</Link>
      <Link href="/login" className={secondaryButton}>Log in</Link>
    </div>
  );

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 pt-5 pb-28">
      <div className="flex flex-col gap-3">
        <h1 className="m-0 text-[32px] leading-tight font-extrabold tracking-tight">Free account</h1>
        <p className="m-0 text-[17px] text-ink-2">
          {user
            ? "You have a free account. Here's everything it includes."
            : "Track your training and see your progress. Sign up with your email. No password needed."}
        </p>
        {actions}
      </div>

      <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2">
        {FEATURES.map((f) => (
          <li key={f.title} className="flex flex-col gap-1.5 rounded-2xl border border-line bg-surface p-[18px]">
            <h2 className="m-0 flex items-center gap-2 text-lg font-bold">
              <span aria-hidden="true" className="text-accent-text">✓</span>
              {f.title}
            </h2>
            <p className="m-0 text-[15px] text-ink-2">{f.text}</p>
          </li>
        ))}
      </ul>
      <p className="m-0 text-[15px] text-ink-2">We&apos;re adding more to free accounts.</p>

      <Card title="Free without an account too" labelledBy="no-account">
        <p className="m-0 text-[15px] text-ink-2">
          Every workout, The Daily 20, the WOD Builder, the timers, the stretches and the Daily 20 email are free to use
          without an account. An account keeps track of what you do with them.
        </p>
      </Card>

      {!user ? (
        <Card>
          <p className="m-0 text-[15px]">It takes a minute. Choose a username, enter your email and type the code we send.</p>
          {actions}
        </Card>
      ) : null}
    </div>
  );
}
