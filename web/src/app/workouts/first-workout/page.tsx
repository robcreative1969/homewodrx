import type { Metadata } from "next";
import Link from "next/link";
import { BottomBar, primaryAction } from "@/components/BottomBar";
import { Card } from "@/components/Card";
import { LogPanel } from "@/components/log/LogPanel";
import { FIRST_WORKOUT, firstWorkoutSeconds } from "@/lib/firstWorkout";
import { movementLinker } from "@/lib/workouts";
import { movementPages } from "@/lib/movements";
import { OG_IMAGE } from "@/lib/site";

export const revalidate = 3600;

const minutes = Math.round(firstWorkoutSeconds() / 60);
const description = `A ${minutes}-minute, no-equipment first workout: six basic full-body movements, 40 seconds each with 20 seconds of rest, two rounds. Every move has an easier version.`;

export const metadata: Metadata = {
  title: "First Workout: a 12-minute starter, no equipment",
  description,
  alternates: { canonical: "https://homewodrx.com/workouts/first-workout" },
  openGraph: { url: "https://homewodrx.com/workouts/first-workout", siteName: "HomeWODRx", title: "First Workout", description, type: "article", images: [OG_IMAGE] },
};

export default async function FirstWorkoutPage() {
  const f = FIRST_WORKOUT;
  const [linkFor, pages] = await Promise.all([movementLinker(), movementPages()]);

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 pt-4 pb-8">
      <Card>
        <nav aria-label="Breadcrumb" className="text-[13px] text-ink-3">
          <Link href="/workouts" className="text-ink-2">Workouts</Link>
        </nav>
        <h1 className="m-0 text-[44px] leading-none font-extrabold tracking-tight">{f.name}</h1>
        <p className="m-0 text-[15px] text-ink-2">Six basic movements that work your whole body. No equipment, and every move has an easier version.</p>
        <dl className="m-0 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
          <div className="flex flex-col"><dt className="text-ink-3">Format</dt><dd className="m-0 font-semibold">Intervals</dd></div>
          <div className="flex flex-col"><dt className="text-ink-3">Level</dt><dd className="m-0 font-semibold">Beginner</dd></div>
          <div className="flex flex-col"><dt className="text-ink-3">Time</dt><dd className="m-0 font-mono font-bold">{minutes} min</dd></div>
          <div className="flex flex-col"><dt className="text-ink-3">Equipment</dt><dd className="m-0 font-semibold">None</dd></div>
        </dl>
      </Card>

      <Card title="The workout" labelledBy="the-workout">
        <p className="m-0 font-mono text-[22px] leading-tight font-bold tracking-tight text-accent-text">{f.scheme}</p>
        <ol className="m-0 flex list-none flex-col p-0">
          {f.rows.map((r) => {
            const slug = linkFor(r.name);
            return (
              <li key={r.name} className="flex flex-col gap-0.5 border-t border-divider py-3">
                {slug ? (
                  <Link href={pages.hrefFor(slug)} className="text-lg font-bold text-ink">{r.name}</Link>
                ) : (
                  <span className="text-lg font-bold">{r.name}</span>
                )}
                <span className="text-[15px] text-ink-2">Easier: {r.easier}</span>
              </li>
            );
          })}
        </ol>
      </Card>

      <Card title="How it works" labelledBy="how-it-works">
        <ul className="m-0 flex flex-col gap-2 pl-5 text-[15px]">
          <li>Do each move for 40 seconds, then rest for 20 while the next one comes up. The timer beeps at every change.</li>
          <li>Go at a pace you could keep talking at. There&apos;s no score: the goal is to finish feeling good.</li>
          <li>Tap Demo on the timer&apos;s start screen to watch any move before you begin.</li>
          <li>Stop if anything hurts, as opposed to just feeling hard.</li>
        </ul>
      </Card>

      <LogPanel target={{ source: "library", slug: f.slug, title: f.name, score: "reps" }} scoreless />

      <Card title="What's next" labelledBy="whats-next">
        <p className="m-0 text-[15px]">
          When this feels comfortable, try <Link href="/daily-wod" className="font-semibold text-accent-text">the Daily 20</Link>: a new 20-minute workout every day.
        </p>
      </Card>

      <BottomBar>
        <Link href={`/workouts/${f.slug}/go`} className={primaryAction}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="13" r="8" />
            <path d="M12 9v4l2.5 2.5M9 2h6" />
          </svg>
          Start Timer
        </Link>
      </BottomBar>
    </div>
  );
}
