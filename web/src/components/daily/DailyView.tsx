import { ShareButton } from "@/components/ShareButton";
import Link from "next/link";
import { BottomBar, primaryAction } from "@/components/BottomBar";
import { Card } from "@/components/Card";
import { LogPanel } from "@/components/log/LogPanel";
import { SaveButton } from "@/components/saved/SaveButton";
import { emomGroupLabel, emomGroups, repGrid, scoreKindFor } from "@/lib/log";
import { levelLabel } from "@/lib/labels";
import { bodyFocusLabel, formatLongDate, getDaily10, getDaily20, shiftDate, todayEastern } from "@/lib/daily";
import { movementPages } from "@/lib/movements";
import { movementLinker } from "@/lib/workouts";
import { gearSwapsFor, MOVES, type GearSwap } from "@/lib/gearSwaps";
import { currentChallenge } from "@/lib/challenges";
import { BodyMap } from "@/components/BodyMap";
import { routineMuscles, workoutMuscles } from "@/lib/muscles";
import { dailyWarmup, LONG_WARMUP_SECONDS, WARMUP_SECONDS, warmupMinutes } from "@/lib/warmup";
import { withWarmupDetails } from "@/lib/warmupDetails";
import { VideoPlayer } from "@/components/VideoPlayer";
import { quickStart } from "@/lib/videoStarts";
import { loadMovementPool } from "@/lib/movementPool";

/** Link to one day: today lives at /daily-wod, every past day at its own address. */
export function dayHref(date: string, today: string) {
  return date >= today ? "/daily-wod" : `/daily-wod/${date}`;
}

/** One day's Daily 20 and Daily 10: the page at /daily-wod (today) and /daily-wod/<date> (past days). */
export async function DailyView({ date }: { date: string }) {
  const today = todayEastern();
  const isToday = date === today;
  const [wod, stretch, linkFor, pool, pages] = await Promise.all([getDaily20(date), getDaily10(date), movementLinker(), loadMovementPool(), movementPages()]);
  const muscleMap = wod ? await workoutMuscles(wod.rows.map((r) => r.slug ?? linkFor(r.movement))) : null;
  const stretchMap = stretch ? await routineMuscles(stretch.rows.map((x) => x.slug)) : null;
  // A no-gear swap next to each movement that needs gear, so everyone can do the same workout.
  const swaps = wod ? gearSwapsFor(wod.rows.map((r) => r.slug ?? linkFor(r.movement))) : [];
  // A swap links to its movement page only once that page exists.
  const swapHref = (s: GearSwap) => {
    const name = s.slug ? (MOVES as Record<string, string>)[s.slug] ?? s.swap : null;
    return name && linkFor(name) === s.slug ? pages.hrefFor(s.slug) : null;
  };
  const goHref = isToday ? "/daily-wod/go" : `/daily-wod/go?date=${date}`;
  const warmupHref = isToday ? "/daily-wod/warmup" : `/daily-wod/warmup?date=${date}`;
  const groups = new Map(pool.map((m) => [m.slug, m.move?.group]));
  const warmup = wod ? await withWarmupDetails(dailyWarmup(wod, linkFor, (slug) => groups.get(slug))) : [];
  // Point to the monthly challenge while it's running, and in the week before it starts.
  const challenge = currentChallenge(today);
  const showChallenge = today <= challenge.last && shiftDate(today, 7) >= challenge.first;

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 pt-5 pb-8">
      <div className="flex items-end justify-between gap-3">
        <div className="flex flex-col">
          <h1 className="m-0 text-[32px] leading-tight font-extrabold tracking-tight">{isToday ? "Today" : formatLongDate(date)}</h1>
          <p className="m-0 font-mono text-[13px] text-ink-2">{isToday ? formatLongDate(date) : "A past day"}</p>
        </div>
        <div className="flex items-center gap-1.5">
          {wod ? <SaveButton target={{ kind: "daily20", date: wod.date, title: "The Daily 20" }} /> : null}
          <ShareButton title="The Daily 20 on HomeWODRx" />
        </div>
      </div>

      {/* Labelled, so past workouts are easy to find (Rob, Nov 28: the bare arrows weren't obvious). */}
      <nav aria-label="Other days" className="flex flex-wrap gap-2">
        <Link href={dayHref(shiftDate(date, -1), today)} className="flex min-h-11 items-center gap-1.5 rounded-xl border border-line bg-surface px-3.5 text-[15px] font-semibold text-ink no-underline">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
          Previous day
        </Link>
        {!isToday ? (
          <>
            <Link href={dayHref(shiftDate(date, 1), today)} className="flex min-h-11 items-center gap-1.5 rounded-xl border border-line bg-surface px-3.5 text-[15px] font-semibold text-ink no-underline">
              Next day
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
            </Link>
            <Link href="/daily-wod" className="flex min-h-11 items-center gap-1.5 rounded-xl border border-line bg-surface px-3.5 text-[15px] font-semibold text-accent-text no-underline">
              Back to today
            </Link>
          </>
        ) : null}
        <Link href="/daily-wod/past" className="flex min-h-11 items-center gap-1.5 rounded-xl border border-line bg-surface px-3.5 text-[15px] font-semibold text-ink no-underline">
          All past days
        </Link>
      </nav>

      <p className="m-0 text-[15px] text-ink-2">
        A new, free workout and stretch routine every day.
      </p>

      {wod ? (
        <Card title="The Daily 20" labelledBy="daily-20" aside={<span className="font-mono text-[13px] text-ink-2">{wod.formatLabel} · 20 min</span>}>
          <dl className="m-0 grid grid-cols-3 gap-2 text-sm">
            <div className="flex flex-col"><dt className="text-ink-3">Level</dt><dd className="m-0 font-semibold">{levelLabel(wod.difficulty)}</dd></div>
            <div className="flex flex-col"><dt className="text-ink-3">Focus</dt><dd className="m-0 font-semibold">{bodyFocusLabel(wod.bodyFocus)}</dd></div>
            <div className="flex flex-col"><dt className="text-ink-3">Equipment</dt><dd className="m-0 font-semibold">{wod.equipment.length ? wod.equipment.join(", ") : "None"}</dd></div>
          </dl>
          <p className="m-0 text-[15px]">{wod.description}</p>
          <ul className="m-0 flex list-none flex-col p-0">
            {wod.rows.map((r, i) => {
              const swap = swaps[i];
              // Two-movement EMOM minutes: a heading over each pair (Rob, Dec 9 2026).
              const groups = wod.format === "emom" && r.minute ? emomGroups(wod.rows) : null;
              const gi = groups ? groups.findIndex((g) => g[0] === r) : -1;
              return (
              <li key={r.movement} className="flex flex-col border-t border-divider py-3">
                {groups && gi >= 0 ? (
                  <span className="mb-1 text-xs font-bold tracking-wider text-accent-text uppercase">{emomGroupLabel(gi, groups.length)}</span>
                ) : null}
                <span className="flex items-baseline justify-between gap-3">
                  {linkFor(r.movement) ? (
                    <Link href={pages.hrefFor(linkFor(r.movement)!)} className="text-lg font-bold text-ink">{r.movement}</Link>
                  ) : (
                    <span className="text-lg font-bold">{r.movement}</span>
                  )}
                  {r.reps && !` ${r.movement} `.toLowerCase().includes(` ${r.reps} `.toLowerCase()) ? (
                    <span className="shrink-0 font-mono text-sm text-ink-2">{r.reps}</span>
                  ) : null}
                </span>
                {r.tip ? <span className="text-sm text-ink-2">{r.tip}</span> : null}
                {r.scale ? <span className="text-sm text-ink-2"><span className="font-semibold text-ink">Scale:</span> {r.scale}</span> : null}
                {swap ? (
                  <span className="text-sm text-ink-2">
                    <span className="font-semibold text-ink">No {swap.gear}?</span>{" "}
                    {swapHref(swap) ? <Link href={swapHref(swap)!} className="text-ink-2">{swap.swap}</Link> : swap.swap}
                  </span>
                ) : null}
              </li>
              );
            })}
          </ul>
          <p className="m-0 rounded-xl bg-surface-muted px-3.5 py-2.5 text-[15px]"><strong>Score:</strong> {wod.scoring}</p>
        </Card>
      ) : null}

      {warmup.length ? (
        <Card title="Warm-up" labelledBy="warm-up" aside={<span className="font-mono text-[13px] text-ink-2">{warmupMinutes(warmup)} · no gear</span>}>
          <p className="m-0 text-[15px]">
            {warmup.length} moves, {WARMUP_SECONDS} seconds each{warmup.some((m) => m.seconds === LONG_WARMUP_SECONDS) ? " (a minute for the longer ones)" : ""}, matched to {isToday ? "today's" : "this"} workout. Tap Warm up first and the timer runs it, then opens the Daily 20.
          </p>
          <details className="group/all">
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 font-semibold text-accent-text [&::-webkit-details-marker]:hidden">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="transition-transform group-open/all:rotate-90"><path d="m9 18 6-6-6-6" /></svg>
              See the moves
            </summary>
            <ol className="m-0 flex list-none flex-col p-0">
              {warmup.map((m, i) => (
                <li key={`${m.name}-${i}`} className="border-t border-divider">
                  {/* Tap a move to see how it's done right here: the tip and the demo video (Rob, Dec 8). */}
                  <details className="group/move">
                    <summary className="flex cursor-pointer list-none gap-3 py-2.5 [&::-webkit-details-marker]:hidden">
                      <span className="w-5 shrink-0 font-mono font-bold text-accent-text">{i + 1}</span>
                      <span className="flex flex-1 flex-col">
                        <span className="font-bold">{m.name}</span>
                        <span className="text-sm text-ink-2">{m.note}</span>
                      </span>
                      {m.tip || m.videoId ? (
                        <span className="flex shrink-0 items-center gap-1 self-center text-sm font-semibold text-accent-text">
                          <span className="group-open/move:hidden">How</span>
                          <span className="hidden group-open/move:inline">Hide</span>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="transition-transform group-open/move:rotate-90"><path d="m9 18 6-6-6-6" /></svg>
                        </span>
                      ) : null}
                    </summary>
                    <div className="flex flex-col gap-2 pb-3 pl-8">
                      {m.tip ? <p className="m-0 text-[15px]">{m.tip}</p> : null}
                      {m.videoId ? <VideoPlayer videoId={m.videoId} title={`${m.name} demo video`} start={quickStart(m.videoId)} /> : null}
                      {m.href ? <Link href={m.href} className="text-sm font-semibold text-accent-text">More about {m.name}</Link> : null}
                    </div>
                  </details>
                </li>
              ))}
            </ol>
          </details>
        </Card>
      ) : null}

      {muscleMap ? <BodyMap map={muscleMap} title="Muscles worked today" /> : null}

      {showChallenge ? (
        <Link href="/challenge" className="flex min-h-14 items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-[18px] py-3 text-ink no-underline">
          <span className="flex flex-col">
            <span className="font-bold">{challenge.title}</span>
            <span className="text-sm text-ink-2">Do 20 workouts in {challenge.label.split(" ")[0]}. Any workout you log counts.</span>
          </span>
          <span aria-hidden="true" className="text-ink-2">›</span>
        </Link>
      ) : null}

      {wod ? <LogPanel
          target={{ source: "daily20", date: wod.date, title: "The Daily 20", score: scoreKindFor(wod.format) }}
          grid={repGrid(wod.format, wod.rows.map((r) => ({ name: r.movement, reps: r.reps, minute: r.minute })), 20, wod.scoring, { rounds: wod.rounds, seconds: wod.stationSeconds })}
        /> : null}

      {stretch ? (
        <Card title="The Daily 10" labelledBy="daily-10-title" aside={<span className="font-mono text-[13px] text-ink-2">{stretch.totalMin} min</span>}>
          <p className="m-0 font-semibold">{stretch.label}</p>
          <ol className="m-0 flex list-none flex-col p-0">
            {stretch.rows.map((s, i) => (
              <li key={s.slug} className="flex gap-3 border-t border-divider py-2.5">
                <span className="w-5 shrink-0 font-mono font-bold text-accent-text">{i + 1}</span>
                <span className="flex flex-1 flex-col">
                  <span className="flex items-baseline justify-between gap-3">
                    <Link href={`/stretches/${s.slug}`} className="font-bold text-ink">{s.name}</Link>
                    <span className="shrink-0 font-mono text-sm text-ink-2">{s.hold} sec{s.sides ? " each side" : ""}</span>
                  </span>
                  {s.tip ? <span className="text-sm text-ink-2">{s.tip}</span> : null}
                </span>
              </li>
            ))}
          </ol>
        </Card>
      ) : null}

      {stretchMap ? <BodyMap map={stretchMap} stretch title="Muscles the Daily 10 stretches" /> : null}

      {wod ? (
        <BottomBar>
          {warmup.length ? (
            <Link href={warmupHref} className="flex h-14 shrink-0 items-center justify-center rounded-[14px] border-[1.5px] border-ink bg-surface px-4 text-[15px] leading-tight font-bold text-ink no-underline">
              Warm up first
            </Link>
          ) : null}
          <Link href={goHref} className={primaryAction}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="13" r="8" />
              <path d="M12 9v4l2.5 2.5M9 2h6" />
            </svg>
            Start The Daily 20
          </Link>
        </BottomBar>
      ) : null}
    </div>
  );
}
