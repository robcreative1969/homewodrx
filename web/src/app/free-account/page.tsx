import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { Card } from "@/components/Card";
import { primaryButton, secondaryButton } from "@/components/account/ui";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Free account",
  description:
    "What a free HomeWODRx account adds: log every workout, chase your PRs, build a training streak, save favorites, set your gear and earn challenge badges.",
  alternates: { canonical: "https://homewodrx.com/free-account" },
};

// Features and benefits, not how-to steps (Rob, Nov 29). Only features that exist today;
// add a row when a new account feature ships.
const FEATURES: { title: string; text: ReactNode }[] = [
  { title: "Log every workout", text: "From the WOD to your weekend run, log it all." },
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
            : "Track every workout, see your progress and take on challenges. All you need is an email address."}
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
      <p className="m-0 text-[15px] font-semibold">More features are on the way.</p>

      {!user ? (
        <Card>
          <p className="m-0 text-[17px] font-bold">Ready to start? It&apos;s free.</p>
          {actions}
        </Card>
      ) : null}
    </div>
  );
}
