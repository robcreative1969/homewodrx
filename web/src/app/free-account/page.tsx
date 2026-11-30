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

// Features and benefits, not how-to steps (Rob, Nov 29). Only features that exist today;
// add a row when a new account feature ships.
const FEATURES: { title: string; text: string }[] = [
  {
    title: "Log your workouts and other fitness activities",
    text: "Keep your workouts, runs, rides, rows and more in one place.",
  },
  {
    title: "See your progress and track your efforts",
    text: "See how your scores improve, with your best on every workout.",
  },
  {
    title: "Track your workout history",
    text: "See every day you trained and keep your weekly streak going.",
  },
  {
    title: "Save your favorite workouts",
    text: "Keep the workouts you want to come back to in one list.",
  },
  {
    title: "Your fitness gear and preferences",
    text: "Set your equipment and units once, and the WOD Builder starts with your gear.",
  },
  {
    title: "Take on challenges and earn badges",
    text: "Join challenges like The December Challenge and collect your badges.",
  },
]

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
            <h2 className="m-0 flex items-baseline gap-2 text-lg leading-snug font-bold">
              <span aria-hidden="true" className="text-accent-text">✓</span>
              {f.title}
            </h2>
            <p className="m-0 text-[15px] text-ink-2">{f.text}</p>
          </li>
        ))}
      </ul>
      <p className="m-0 text-[15px] font-semibold">More features on the way!</p>

      {!user ? (
        <Card>
          <p className="m-0 text-[17px] font-bold">Ready to start? It&apos;s free.</p>
          {actions}
        </Card>
      ) : null}
    </div>
  );
}
