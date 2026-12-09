import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/Card";
import { BadgeMark } from "@/components/challenge/BadgeMark";
import { primaryButton, secondaryButton } from "@/components/account/ui";
import { createClient } from "@/lib/supabase/server";
import { challengeProgress, currentChallenge, type ChallengeEntry } from "@/lib/challenges";
import { formatLongDate, todayEastern } from "@/lib/daily";

export const metadata: Metadata = {
  title: "The December Challenge",
  description: "Do 20 workouts in December. Any workout you log counts: the Daily 20, a named workout, the WOD Builder, a run or a class. Free.",
  alternates: { canonical: "https://homewodrx.com/challenge" },
};

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];

function addDays(day: string, n: number) {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export default async function ChallengePage() {
  const today = todayEastern();
  const c = currentChallenge(today);
  const started = today >= c.first;
  const ended = today > c.last;

  // Signed-in members see their own progress. Results are private, so this only ever
  // reads the visitor's own rows; nobody sees anyone else's, or how many have joined.
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  let entries: ChallengeEntry[] = [];
  if (user) {
    const { data } = await supabase
      .from("results")
      .select("source,daily20_date,date")
      .eq("user_id", user.id)
      .gte("date", c.first)
      .lte("date", c.last)
      .limit(1000);
    entries = (data as ChallengeEntry[] | null) ?? [];
  }
  const progress = challengeProgress(c, entries);
  const goal = c.tiers[1].count;

  // The month grid starts on a Monday, with blanks before the 1st.
  const lead = (new Date(`${c.first}T12:00:00Z`).getUTCDay() + 6) % 7;
  const cells: (string | null)[] = Array.from({ length: lead }, () => null);
  for (let d = c.first; d <= c.last; d = addDays(d, 1)) cells.push(d);

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4 px-4 pt-5 pb-8 md:max-w-3xl lg:max-w-5xl">
      <div>
        <h1 className="m-0 text-[32px] leading-tight font-extrabold tracking-tight">{c.title}</h1>
        <p className="m-0 text-ink-2">
          Do {goal} workouts in {c.label.split(" ")[0]}. Any workout counts.{" "}
          {started ? (ended ? "This challenge has ended." : `Ends ${formatLongDate(c.last)}.`) : `Starts ${formatLongDate(c.first)}.`}
        </p>
      </div>

      {/* Phones and tablets: one column. Laptops: progress and calendar left, badges and rules right. */}
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-2 lg:items-start lg:gap-6">
      <div className="flex flex-col gap-4">
      {user ? (
        <Card title="Your progress" labelledBy="progress">
          <div className="flex items-end justify-between gap-4">
            <div className="flex flex-col">
              <span className="font-mono text-[56px] leading-none font-extrabold tracking-tight">{progress.count}</span>
              <span className="font-semibold">of {goal} workouts</span>
            </div>
            <span className="text-right text-sm text-ink-2">
              {progress.next
                ? `${progress.next.count - progress.count} more for the ${progress.next.count} badge`
                : "Every badge earned"}
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="Workouts done toward the goal"
            aria-valuemin={0}
            aria-valuemax={goal}
            aria-valuenow={Math.min(progress.count, goal)}
            className="h-2.5 overflow-hidden rounded-full bg-surface-muted"
          >
            <div className="h-full rounded-full bg-accent" style={{ width: `${Math.min(100, (progress.count / goal) * 100)}%` }} />
          </div>
        </Card>
      ) : (
        <Card>
          <p className="m-0 text-[15px]">
            Create a free account to track your progress and earn the badges. Every workout you log in December counts.
          </p>
          <div className="flex gap-2">
            <Link href="/signup?next=%2Fchallenge" className={primaryButton}>Sign up</Link>
            <Link href="/login?next=%2Fchallenge" className={secondaryButton}>Log in</Link>
          </div>
        </Card>
      )}

      <Card title={c.label} labelledBy="calendar">
        <div className="grid grid-cols-7 gap-1 text-center">
          {WEEKDAYS.map((w, i) => (
            <span key={i} className="text-xs text-ink-3" aria-hidden="true">{w}</span>
          ))}
          {cells.map((d, i) => {
            if (!d) return <span key={`b${i}`} />;
            const n = Number(d.slice(8));
            const done = progress.done.has(d);
            const future = d > today;
            const base = "flex aspect-square items-center justify-center rounded-lg text-sm no-underline";
            if (future) {
              return (
                <span key={d} className={`${base} text-ink-3`}>
                  {n}
                  <span className="sr-only"> (coming up)</span>
                </span>
              );
            }
            return (
              <Link
                key={d}
                href={d === today ? "/daily-wod" : `/daily-wod/${d}`}
                className={`${base} ${done ? "bg-accent font-bold text-accent-ink" : d === today ? "border-[1.5px] border-ink font-bold text-ink" : "border border-line text-ink"}`}
                aria-label={`${formatLongDate(d)}: ${done ? "done" : "open this Daily 20"}`}
              >
                {n}
              </Link>
            );
          })}
        </div>
        <p className="m-0 text-sm text-ink-2">
          {user ? "Filled days have a workout logged. " : ""}Tap a day to open its Daily 20.
        </p>
      </Card>

      </div>
      <div className="flex flex-col gap-4">
      <Card title="Badges" labelledBy="badges">
        <ul className="m-0 flex list-none flex-col p-0">
          {c.tiers.map((t) => {
            const earned = progress.count >= t.count;
            return (
              <li key={t.count} className="flex items-center gap-4 border-t border-divider py-3 first:border-t-0 first:pt-0">
                <BadgeMark count={t.count} tag={c.badgeTag} earned={user ? earned : false} />
                <span className="flex flex-col">
                  <span className="font-bold">{t.name}</span>
                  <span className="text-sm text-ink-2">{user && earned ? "Earned" : t.note}</span>
                </span>
              </li>
            );
          })}
        </ul>
        <p className="m-0 text-sm text-ink-2">
          Badges you earn are kept in{" "}
          <Link href="/accomplishments" className="font-semibold text-accent-text">Accomplishments</Link>.
        </p>
      </Card>

      <Card title="How it works" labelledBy="rules">
        <ul className="m-0 flex list-disc flex-col gap-1.5 pl-5 text-[15px]">
          <li>Log any workout: the Daily 20, a named workout, a WOD Builder workout, or a run, ride or class from <Link href="/history" className="font-semibold text-accent-text">History</Link>.</li>
          <li>Every workout counts, even two on the same day.</li>
          <li>Missed a day? Do that day&apos;s Daily 20 later and it counts too.</li>
          <li>Log everything by {formatLongDate(c.last)}.</li>
        </ul>
      </Card>

      <Link href="/daily-wod" className={primaryButton}>
        {started && !ended ? "Do today's Daily 20" : "Go to The Daily 20"}
      </Link>
      </div>
      </div>
    </div>
  );
}
