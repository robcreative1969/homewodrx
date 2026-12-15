import { ShareButton } from "@/components/ShareButton";
import { BodyMap } from "@/components/BodyMap";
import { workoutMuscles } from "@/lib/muscles";
import type { Metadata } from "next";
import { OG_IMAGE } from "@/lib/site";
import Link from "next/link";
import { Fragment } from "react";
import { collectionForGear } from "@/lib/collections";
import { notFound, permanentRedirect } from "next/navigation";
import { BottomBar, primaryAction } from "@/components/BottomBar";
import { Card } from "@/components/Card";
import { LogPanel } from "@/components/log/LogPanel";
import { SaveButton } from "@/components/saved/SaveButton";
import { repGrid, scoreKindFor } from "@/lib/log";
import { firstNumber, libraryMode, stationsOf } from "@/lib/session";
import { VideoPlayer } from "@/components/VideoPlayer";
import { Weight } from "@/components/weights/Weight";
import { categoryLabel, categoryParam, equipmentLabels, levelLabel } from "@/lib/labels";
import {
  getWorkout,
  listWorkouts,
  movementLinker,
  relatedWorkouts,
  scoreInstruction,
  scoreTargets,
} from "@/lib/workouts";
import { movementPages } from "@/lib/movements";
import { youtubeId } from "@/lib/youtube";
import { extrasFor } from "@/lib/workoutExtras";

// Pages are built ahead of time and refreshed hourly; new workouts render on first visit.
export const revalidate = 3600;

// Built on first visit, then cached (revalidate below), so a deploy doesn't load every
// page from the database at once (Supabase Disk IO budget, Nov 25).
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PageProps<"/workouts/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const w = await getWorkout(slug);
  if (!w) return {};
  const title = w.scheme ? `${w.name}: ${w.scheme}` : `${w.name} workout`;
  // Cut at a word, not mid-word, when the description runs past what Google shows.
  const full = (w.description ?? "").trim();
  const description = full.length <= 155 ? full : `${full.slice(0, 155).replace(/\s+\S*$/, "")}…`;
  return {
    title,
    description,
    alternates: { canonical: `https://homewodrx.com/workouts/${w.slug}` },
    openGraph: { url: `https://homewodrx.com/workouts/${w.slug}`, siteName: "HomeWODRx", title, description, type: "article", images: [OG_IMAGE] },
  };
}

// Cues hold technique only; score targets live in the Score section (CONTENT-GUIDE.md §4).
const SCORE_TALK = /\b(sub-\d|elite|under \d+\s*min|minutes? is)/i;

export default async function WorkoutPage({ params }: PageProps<"/workouts/[slug]">) {
  const { slug } = await params;
  const [w, all, linkFor, pages] = await Promise.all([getWorkout(slug), listWorkouts(), movementLinker(), movementPages()]);
  // The old site had a few underscore addresses (fight_gone_bad); send them to the real page.
  if (!w && slug.includes("_")) permanentRedirect(`/workouts/${slug.replace(/_/g, "-")}`);
  if (!w) notFound();
  // The log's boxes: per minute (EMOM), per round (Tabata) or per station (Fight Gone Bad style).
  const libRows = (w.movements ?? []).map((m) => ({ name: m.name, reps: m.reps }));
  const libMode = libraryMode(w.format, w.scheme, libRows);
  const stationRows = libRows.filter((m) => !/^rest$/i.test(m.name.trim()));
  const muscleMap = await workoutMuscles((w.movements ?? []).map((m) => m.slug ?? linkFor(m.name)));

  const video = youtubeId(w.youtube_url);
  const targets = scoreTargets(w.scoring_notes);
  const tiers = targets?.kind === "time" ? targets.tiers : [];
  const instruction = scoreInstruction(w.scoring_notes);
  const extras = extrasFor(w.slug);
  const cues = extras?.cues ?? (w.coaching_tips ?? []).filter((c) => !SCORE_TALK.test(c));
  const faqs = extras?.faqs ?? w.faqs ?? [];
  const related = relatedWorkouts(w, all);
  const catParam = categoryParam(w.category);
  // Reps that just repeat the scheme ("21 – 15 – 9" under "21-15-9 For Time") are shown once.
  const digits = (s: string | null | undefined) => (s ?? "").match(/\d+/g)?.join("-") ?? "";
  const schemeDigits = digits(w.scheme);
  const showReps = (reps?: string) => !!reps && !(schemeDigits && schemeDigits.startsWith(digits(reps)) && digits(reps));

  const facts = [
    ["Format", w.format],
    ["Level", levelLabel(w.difficulty)],
    ["Typical time", w.duration_estimate],
    ["Equipment", equipmentLabels(w.equipment).join(", ")],
  ].filter(([, v]) => v) as [string, string][];

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 pt-4 pb-8">
      <Card>
        <div className="flex items-center justify-between gap-3">
          <nav aria-label="Breadcrumb" className="text-[13px] text-ink-3">
            <Link href="/workouts" className="text-ink-2">Workouts</Link>
            {" › "}
            <Link href={catParam ? `/workouts?category=${catParam}` : "/workouts"} className="text-ink-2">
              {categoryLabel(w.category)}
            </Link>
          </nav>
          <div className="flex shrink-0 items-center gap-1.5">
            <SaveButton target={{ kind: "library", slug: w.slug, title: w.name }} />
            <ShareButton title={w.name} />
          </div>
        </div>
        <h1 className="m-0 text-[44px] leading-none font-extrabold tracking-tight">{w.name}</h1>
        {w.category === "variation" ? (
          <p className="m-0 text-[15px] text-ink-2">A HomeWODRx variation of a classic workout, not an official CrossFit benchmark.</p>
        ) : null}
        <dl className="m-0 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
          {facts.map(([label, value]) => (
            <div key={label} className="flex flex-col">
              <dt className="text-ink-3">{label}</dt>
              <dd className={`m-0 ${label === "Typical time" ? "font-mono font-bold" : "font-semibold"}`}>
                {label === "Equipment" ? (
                  // Each piece of gear links to its collection (/wods/...) when the workout is in it.
                  equipmentLabels(w.equipment).map((g, i) => {
                    const c = collectionForGear(g);
                    return (
                      <Fragment key={g}>
                        {i ? ", " : ""}
                        {c && c.matches(w) ? <Link href={`/wods/${c.slug}`} className="text-ink">{g}</Link> : g}
                      </Fragment>
                    );
                  })
                ) : label === "Format" && /^amrap/i.test(value) ? (
                  <Link href="/wods/amrap" className="text-ink">{value}</Link>
                ) : (
                  value
                )}
              </dd>
            </div>
          ))}
        </dl>
      </Card>

      <Card title="The workout" labelledBy="the-workout">
        {w.scheme ? (
          <p className="m-0 font-mono text-[26px] leading-tight font-bold tracking-tight text-accent-text">{w.scheme}</p>
        ) : null}
        <ul className="m-0 flex list-none flex-col p-0">
          {(w.movements ?? []).map((m, i) => {
            const mSlug = m.slug ?? linkFor(m.name);
            const load = [m.rx_men, m.rx_women].filter(Boolean).join(" / ");
            return (
              <li key={`${m.name}-${i}`} className="flex items-center justify-between gap-3 border-t border-divider py-3">
                <span className="flex flex-col">
                  {showReps(m.reps) ? <span className="font-mono text-sm text-ink-2">{m.reps}</span> : null}
                  {mSlug ? (
                    <Link href={pages.hrefFor(mSlug)} className="text-lg font-bold text-ink">{m.name}</Link>
                  ) : (
                    <span className="text-lg font-bold">{m.name}</span>
                  )}
                </span>
                {load ? <span className="shrink-0 font-mono text-sm text-ink-2"><Weight text={load} hint={m.name} /></span> : null}
              </li>
            );
          })}
        </ul>
      </Card>

      {muscleMap ? <BodyMap map={muscleMap} /> : null}

      {video ? (
        <Card title="Watch it first" labelledBy="watch-it-first">
          <div className="mx-auto w-full max-w-3xl">
            <VideoPlayer videoId={video} title={`${w.name} workout video`} />
          </div>
        </Card>
      ) : null}

      {w.scoring_notes ? (
        <Card title="Score" labelledBy="score">
          {instruction ? <p className="m-0 text-ink-2"><Weight text={instruction} /></p> : null}
          {tiers.length ? (
            <dl className="m-0 grid grid-cols-3 gap-2 text-sm">
              {tiers.map((t) => (
                <div key={t.label} className="flex flex-col">
                  <dt className="font-bold">{t.label}</dt>
                  <dd className="m-0 font-mono">under {t.value}:00</dd>
                </div>
              ))}
            </dl>
          ) : null}
          {targets?.kind === "count" ? (
            <dl className="m-0 flex flex-col text-sm">
              {targets.tiers.map((t) => (
                <div key={t.label} className="flex items-baseline justify-between border-t border-divider py-2">
                  <dt className="font-bold">{t.label}</dt>
                  <dd className="m-0 font-mono">{t.value}+{targets.unit ? ` ${targets.unit}` : ""}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </Card>
      ) : null}

      {extras?.pacing?.length ? (
        <Card title="Pacing plan" labelledBy="pacing-plan">
          <dl className="m-0 flex flex-col text-[15px]">
            {extras.pacing.map((p) => (
              <div key={p.goal} className="flex flex-col gap-0.5 border-t border-divider py-2.5 first:border-t-0 first:pt-0">
                <dt className="font-mono text-sm font-bold">{p.goal}</dt>
                <dd className="m-0">{p.plan}</dd>
              </div>
            ))}
          </dl>
        </Card>
      ) : null}

      <LogPanel
        target={{ source: "library", slug: w.slug, title: w.name, score: scoreKindFor(libMode) }}
        grid={
          libMode === "stations"
            ? repGrid("stations", stationRows, null, w.scoring_notes, { rounds: firstNumber((w.scheme ?? "").match(/\d+\s*rounds?/i)?.[0]) ?? 1, seconds: stationsOf(w.scheme, libRows)?.seconds })
            : repGrid(libMode, libRows, firstNumber(w.format) ?? firstNumber(w.duration_estimate), w.scoring_notes)
        }
      />

      {w.scaling_notes ? (
        <Card title="Scaling" labelledBy="scaling">
          <p className="m-0 text-[15px]"><Weight text={w.scaling_notes} /></p>
        </Card>
      ) : null}

      {extras?.swaps?.length ? (
        <Card title="Gear swaps" labelledBy="gear-swaps">
          {extras.swapsIntro ? <p className="m-0 text-[15px] text-ink-2">{extras.swapsIntro}</p> : null}
          <ul className="m-0 flex list-none flex-col p-0 text-[15px]">
            {extras.swaps.map((sw) => (
              <li key={`${sw.from}-${sw.to}`} className="flex flex-wrap items-baseline gap-x-1.5 border-t border-divider py-2.5">
                <span className="text-ink-2">{sw.from} →</span>
                {sw.slug ? (
                  <Link href={pages.hrefFor(sw.slug)} className="font-bold text-ink">{sw.to}</Link>
                ) : (
                  <span className="font-bold">{sw.to}</span>
                )}
                {sw.note ? <span className="font-mono text-sm text-ink-2"><Weight text={sw.note} /></span> : null}
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      {cues.length ? (
        <Card title="Coaching cues" labelledBy="coaching-cues">
          <ol className="m-0 flex flex-col gap-2.5 pl-5 text-[15px]">
            {cues.map((c) => (
              <li key={c}><Weight text={c} /></li>
            ))}
          </ol>
        </Card>
      ) : null}

      {w.description ? (
        <section aria-labelledby="about" className="flex flex-col gap-1.5 px-1">
          <h2 id="about" className="m-0 text-lg font-bold">About {w.name}</h2>
          <p className="m-0 text-[15px] text-ink-2"><Weight text={w.description} /></p>
        </section>
      ) : null}

      {faqs.length ? (
        <Card title="Questions" labelledBy="faq">
          <div className="flex flex-col">
            {faqs.map((f) => (
              <details key={f.question} className="border-t border-divider py-3">
                <summary className="cursor-pointer font-semibold">{f.question}</summary>
                <p className="m-0 mt-2 text-[15px] text-ink-2"><Weight text={f.answer} /></p>
              </details>
            ))}
          </div>
        </Card>
      ) : null}

      {related.length ? (
        <section aria-labelledby="related" className="flex flex-col gap-2.5">
          <h2 id="related" className="m-0 px-1 text-lg font-bold">You might also like</h2>
          <div className="grid grid-cols-2 gap-2">
            {related.map((r) => (
              <Link
                key={r.slug}
                href={`/workouts/${r.slug}`}
                className="flex flex-col rounded-[14px] border border-line bg-surface px-3.5 py-3 text-ink no-underline"
              >
                <span className="text-[17px] font-extrabold">{r.name}</span>
                <span className="text-[13px] text-ink-2">{categoryLabel(r.category)}</span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <BottomBar>
        <Link href={`/workouts/${w.slug}/go`} className={primaryAction}>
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
