import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BottomBar, primaryAction } from "@/components/BottomBar";
import { Card } from "@/components/Card";
import { LogPanel } from "@/components/log/LogPanel";
import { BodyMap } from "@/components/BodyMap";
import { workoutMuscles } from "@/lib/muscles";
import { SaveButton } from "@/components/saved/SaveButton";
import { repGrid, scoreKindFor } from "@/lib/log";
import { ExclusiveAll } from "@/components/ExclusiveAll";
import { chip, segment } from "@/components/account/ui";
import { UseMyGear } from "./UseMyGear";
import {
  EQUIPMENT,
  FOCUSES,
  FORMATS,
  LEVELS,
  MINUTES,
  STATION_CHOICES,
  builderQuery,
  equipmentLabel,
  newSeed,
  parseBuilderParams,
} from "@/lib/builderOptions";
import { generateWorkout } from "@/lib/generator";
import { loadBuilderPool } from "@/lib/movementPool";
import { movementPages } from "@/lib/movements";

export async function generateMetadata({ searchParams }: PageProps<"/wodbuilder">): Promise<Metadata> {
  const built = parseBuilderParams(await searchParams);
  return {
    title: "WOD Builder",
    description: "Tell the WOD Builder your equipment, time and focus, and it builds a free workout for you.",
    alternates: { canonical: "https://homewodrx.com/wodbuilder" },
    // Built workouts have endless addresses; only the builder itself belongs in search.
    robots: built ? { index: false, follow: true } : undefined,
  };
}


export default async function BuilderPage({ searchParams }: PageProps<"/wodbuilder">) {
  const asked = await searchParams;
  const params = parseBuilderParams(asked);
  // Two steps (Rob, Dec 22 2026: building and rebuilding on one page was confusing). Step 1 is
  // the choices; step 2 is the built workout. edit=1 goes back to step 1 with the choices kept.
  const editing = Boolean(params) && asked.edit === "1";
  // prev=seed.version,… : the workouts "Try a different one" moved on from, newest last.
  const before = (typeof asked.prev === "string" ? asked.prev : "").split(",").filter((p) => /^\d{1,10}\.[1-5]$/.test(p)).slice(-10);
  const withPrev = (query: string, list: string[]) => `/wodbuilder?${query}${list.length ? `&prev=${list.join(",")}` : ""}`;
  // A choice without a seed gets one, so every built workout has a link that rebuilds it.
  // Every new workout uses the current picker; links already out there keep theirs.
  if (params && !params.seed && !editing) redirect(withPrev(builderQuery({ ...params, version: 5 }, newSeed()), before));

  const workout = params?.seed && !editing ? generateWorkout(await loadBuilderPool(), params, params.seed) : null;
  const pages = await movementPages();
  const muscleMap = workout ? await workoutMuscles(workout.rows.map((r) => r.slug)) : null;
  const query = params ? builderQuery(params) : "";
  const anotherHref = params ? withPrev(builderQuery(params, null), [...before, `${params.seed}.${params.version}`].slice(-10)) : "/wodbuilder";
  const last = before.at(-1)?.split(".").map(Number);
  const previousHref = params && last ? withPrev(builderQuery({ ...params, version: last[1] as typeof params.version }, last[0]), before.slice(0, -1)) : null;
  const editHref = `/wodbuilder?${query}&edit=1`;
  const gearCount = params ? params.equipment.filter((e) => e !== "bodyweight").length : 0;
  const summary = params
    ? [
        `${params.minutes} min`,
        params.focus.map((f) => FOCUSES.find((x) => x.code === f)?.label).join(", "),
        params.format === "any" ? null : FORMATS.find((f) => f.code === params.format)?.label,
        LEVELS.find((l) => l.code === params.level)?.label,
        gearCount ? `${gearCount} ${gearCount === 1 ? "piece" : "pieces"} of gear` : "No gear",
      ].filter(Boolean).join(" · ")
    : "";
  const chosen = new Set(params?.equipment ?? []);
  const focus = new Set(params?.focus ?? ["full-body"]);

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 pt-5 pb-8">
      <section className="flex flex-col gap-1">
        <h1 className="m-0 text-[32px] font-extrabold tracking-tight">{workout ? "Your workout" : "WOD Builder"}</h1>
        {workout ? null : <p className="m-0 text-ink-2">Tell us what you have and how long you&apos;ve got. We&apos;ll build the workout.</p>}
        {editing && params?.seed ? (
          <Link href={`/wodbuilder?${query}`} className="flex min-h-11 items-center self-start font-semibold text-ink">
            Back to your workout
          </Link>
        ) : null}
      </section>

      {workout ? (
        <section aria-label="Your choices" className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface py-2 pr-2 pl-[18px]">
          <p className="m-0 text-[15px] text-ink-2">{summary}</p>
          <Link href={editHref} className="flex min-h-11 shrink-0 items-center rounded-xl border-[1.5px] border-ink px-4 font-bold text-ink no-underline">
            Edit
          </Link>
        </section>
      ) : null}

      {params && !workout && !editing ? (
        <p className="m-0 rounded-2xl border border-line bg-surface p-4">
          There aren&apos;t enough movements for those choices. Add some equipment or pick a wider focus.
        </p>
      ) : null}

      {workout ? (
        <Card title={workout.title} labelledBy="built" aside={<span className="font-mono text-[13px] text-ink-2">{workout.formatLabel} · {workout.minutes} min</span>}>
          <div className="-mt-1 flex">
            <SaveButton target={{ kind: "builder", query, workout }} />
          </div>
          <dl className="m-0 text-sm">
            <div className="flex flex-col"><dt className="text-ink-3">Equipment</dt><dd className="m-0 font-semibold">{workout.equipment.length ? workout.equipment.map(equipmentLabel).join(", ") : "None"}</dd></div>
          </dl>
          <p className="m-0 text-[15px]">{workout.description}</p>
          <ul className="m-0 flex list-none flex-col p-0">
            {workout.rows.map((r) => (
              <li key={r.slug} className="flex flex-col border-t border-divider py-3">
                <span className="flex items-baseline justify-between gap-3">
                  <Link href={pages.hrefFor(r.slug)} className="text-lg font-bold text-ink">{r.movement}</Link>
                  {/* "1000m Row" already says its distance */}
                  {r.reps && !` ${r.movement} `.toLowerCase().includes(` ${r.reps} `.toLowerCase()) ? (
                    <span className="shrink-0 font-mono text-sm text-ink-2">{r.reps}</span>
                  ) : null}
                </span>
                {r.tip ? <span className="text-sm text-ink-2">{r.tip}</span> : null}
              </li>
            ))}
          </ul>
          <p className="m-0 rounded-xl bg-surface-muted px-3.5 py-2.5 text-[15px]"><strong>Score:</strong> {workout.scoring}</p>
          <div className="flex flex-wrap gap-2">
            {/* No prefetch: the address picks a new workout each time it's opened. */}
            <Link href={anotherHref} prefetch={false} className="flex min-h-11 items-center rounded-xl border-[1.5px] border-ink px-4 font-bold text-ink no-underline">
              Try a different one
            </Link>
            {previousHref ? (
              <Link href={previousHref} className="flex min-h-11 items-center rounded-xl px-2 font-semibold text-ink">
                Previous workout
              </Link>
            ) : null}
          </div>
        </Card>
      ) : null}

      {muscleMap ? <BodyMap map={muscleMap} /> : null}

      {workout ? <LogPanel
          target={{ source: "builder", title: workout.title, score: scoreKindFor(workout.format), query }}
          grid={repGrid(workout.format, workout.rows.map((r) => ({ name: r.movement, reps: r.reps })), workout.minutes, workout.scoring, { rounds: workout.rounds, seconds: workout.stationSeconds })}
        /> : null}

      {workout ? null : <form id="builder-form" action="/wodbuilder" className="flex flex-col gap-4" aria-labelledby="choices">
        <h2 id="choices" className="sr-only">Your choices</h2>

        <fieldset className="m-0 flex flex-col gap-3 rounded-2xl border border-line bg-surface p-[18px]">
          <legend className="sr-only">Your equipment</legend>
          <p aria-hidden="true" className="m-0 text-[17px] font-bold">1. Your equipment</p>
          <div className="flex flex-wrap gap-2">
            {EQUIPMENT.map((e) => (
              <label key={e.code} className={chip}>
                <input type="checkbox" name="eq" value={e.code} defaultChecked={chosen.has(e.code)} className="sr-only" />
                {e.label}
              </label>
            ))}
          </div>
          <p className="m-0 text-[13px] text-ink-2">Bodyweight movements are always included. Select five or more and each workout uses two or three of them. For back squats and barbell bench presses, select the squat rack too.</p>
          {!params ? <UseMyGear formId="builder-form" /> : null}
        </fieldset>

        <fieldset className="m-0 flex flex-col gap-3 rounded-2xl border border-line bg-surface p-[18px]">
          <legend className="sr-only">Time</legend>
          <p aria-hidden="true" className="m-0 text-[17px] font-bold">2. Time</p>
          <div className="grid grid-cols-5 gap-1 rounded-xl bg-surface-muted p-1">
            {MINUTES.map((m) => (
              <label key={m} className={segment}>
                <input type="radio" name="t" value={m} defaultChecked={(params?.minutes ?? 20) === m} className="sr-only" />
                {m}
              </label>
            ))}
          </div>
          <p className="m-0 text-[13px] text-ink-2">Minutes, not counting warm-up and cool-down.</p>
        </fieldset>

        <fieldset className="m-0 flex flex-col gap-3 rounded-2xl border border-line bg-surface p-[18px]">
          <legend className="sr-only">Focus</legend>
          <p aria-hidden="true" className="m-0 text-[17px] font-bold">3. Focus</p>
          <div className="flex flex-wrap gap-2">
            {FOCUSES.map((f) => (
              <label key={f.code} className={chip}>
                <input type="checkbox" name="focus" value={f.code} defaultChecked={focus.has(f.code)} className="sr-only" />
                {f.label}
              </label>
            ))}
          </div>
          <p className="m-0 text-[13px] text-ink-2">Pick one or more.</p>
          <ExclusiveAll name="focus" all="full-body" />
        </fieldset>

        <fieldset className="group/fmt m-0 flex flex-col gap-3 rounded-2xl border border-line bg-surface p-[18px]">
          <legend className="sr-only">Format</legend>
          <p aria-hidden="true" className="m-0 text-[17px] font-bold">4. Format</p>
          <div className="flex flex-wrap gap-2">
            {FORMATS.map((f) => (
              <label key={f.code} className={chip}>
                <input type="radio" name="fmt" value={f.code} defaultChecked={(params?.format ?? "any") === f.code} className="sr-only" />
                {f.label}
              </label>
            ))}
          </div>
          {/* Shown only while Stations is picked (CSS, so it works without JavaScript). */}
          <div className="hidden flex-col gap-2 group-has-[input[value=stations]:checked]/fmt:flex">
            <p className="m-0 text-sm font-semibold">Time at each station</p>
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-surface-muted p-1">
              {STATION_CHOICES.map((c) => (
                <label key={c.seconds} className={`${segment} font-sans text-sm`}>
                  <input type="radio" name="st" value={c.seconds} defaultChecked={(params?.stationSeconds ?? 60) === c.seconds} className="sr-only" />
                  {c.label}
                </label>
              ))}
            </div>
            <p className="m-0 text-[13px] text-ink-2">Max reps at each station, then the next one on the beep.</p>
          </div>
          <Link href="/blog/wod-formats-explained" className="text-sm font-semibold text-ink">What do these mean?</Link>
        </fieldset>

        <fieldset className="m-0 flex flex-col gap-3 rounded-2xl border border-line bg-surface p-[18px]">
          <legend className="sr-only">Level</legend>
          <p aria-hidden="true" className="m-0 text-[17px] font-bold">5. Level</p>
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-surface-muted p-1">
            {LEVELS.map((l) => (
              <label key={l.code} className={`${segment} font-sans text-sm`}>
                <input type="radio" name="lvl" value={l.code} defaultChecked={(params?.level ?? "intermediate") === l.code} className="sr-only" />
                {l.label}
              </label>
            ))}
          </div>
        </fieldset>

      </form>}

      <BottomBar>
        {workout ? (
          <Link href={`/wodbuilder/go?${query}`} className={primaryAction}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="13" r="8" />
              <path d="M12 9v4l2.5 2.5M9 2h6" />
            </svg>
            Start Timer
          </Link>
        ) : (
          <button type="submit" form="builder-form" className={primaryAction}>
            Build my workout
          </button>
        )}
      </BottomBar>
    </div>
  );
}
