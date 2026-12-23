import type { Metadata } from "next";
import { BodyMap } from "@/components/BodyMap";
import { routineMuscles } from "@/lib/muscles";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BottomBar, primaryAction } from "@/components/BottomBar";
import { Card } from "@/components/Card";
import { ExclusiveAll } from "@/components/ExclusiveAll";
import { chip, segment } from "@/components/account/ui";
import { newSeed } from "@/lib/builderOptions";
import {
  STRETCH_FOCUSES,
  STRETCH_LEVELS,
  STRETCH_MINUTES,
  STRETCH_TYPES,
  buildStretchRoutine,
  parseStretchParams,
  stretchQuery,
} from "@/lib/stretchBuilder";
import { loadStretchPool } from "@/lib/stretches";

export async function generateMetadata({ searchParams }: PageProps<"/stretchbuilder">): Promise<Metadata> {
  const built = parseStretchParams(await searchParams);
  return {
    title: "Stretch Builder",
    description: "Pick the areas to stretch and how long you have, and the Stretch Builder puts together a free routine with a follow-along timer.",
    alternates: { canonical: "https://homewodrx.com/stretchbuilder" },
    robots: built ? { index: false, follow: true } : undefined,
  };
}

export default async function StretchBuilderPage({ searchParams }: PageProps<"/stretchbuilder">) {
  const asked = await searchParams;
  const params = parseStretchParams(asked);
  // Two steps, the same as the WOD Builder (Rob, Dec 22 2026): the choices, then the built
  // routine. edit=1 goes back to the choices with everything kept.
  const editing = Boolean(params) && asked.edit === "1";
  // prev=seed.version,… : the routines "Try a different one" moved on from, newest last.
  const before = (typeof asked.prev === "string" ? asked.prev : "").split(",").filter((p) => /^\d{1,10}\.[1-3]$/.test(p)).slice(-10);
  const withPrev = (query: string, list: string[]) => `/stretchbuilder?${query}${list.length ? `&prev=${list.join(",")}` : ""}`;
  // A choice without a seed gets one, so every built routine has a link that rebuilds it.
  if (params && !params.seed && !editing) redirect(withPrev(stretchQuery(params, newSeed()), before));

  const routine = params?.seed && !editing ? buildStretchRoutine(await loadStretchPool(), params, params.seed) : null;
  const muscleMap = routine ? await routineMuscles(routine.steps.map((x) => x.slug)) : null;
  const query = params ? stretchQuery(params) : "";
  const anotherHref = params ? withPrev(stretchQuery(params, null), [...before, `${params.seed}.${params.version}`].slice(-10)) : "/stretchbuilder";
  const last = before.at(-1)?.split(".").map(Number);
  const previousHref = params && last ? withPrev(stretchQuery({ ...params, seed: last[0], version: last[1] }), before.slice(0, -1)) : null;
  const summary = params
    ? [
        `${params.minutes} min`,
        params.focus.map((f) => STRETCH_FOCUSES.find((x) => x.code === f)?.label).join(", "),
        params.types.length < STRETCH_TYPES.length ? STRETCH_TYPES.filter((t) => params.types.includes(t.code)).map((t) => t.label).join(", ") : null,
        STRETCH_LEVELS.find((l) => l.code === params.level)?.label,
      ].filter(Boolean).join(" · ")
    : "";
  const focus = new Set(params?.focus ?? ["full"]);
  const types = new Set<string>(params?.types ?? STRETCH_TYPES.map((t) => t.code));

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 pt-5 pb-8">
      <section className="flex flex-col gap-1">
        <h1 className="m-0 text-[32px] font-extrabold tracking-tight">{routine ? "Your routine" : "Stretch Builder"}</h1>
        {routine ? null : (
          <p className="m-0 text-ink-2">
            Pick what feels tight and how long you have. We&apos;ll build the routine and time it for you. Or browse the{" "}
            <Link href="/stretch-routines" className="font-semibold text-ink">ready-made routines</Link>.
          </p>
        )}
        {editing && params?.seed ? (
          <Link href={`/stretchbuilder?${query}`} className="flex min-h-11 items-center self-start font-semibold text-ink">
            Back to your routine
          </Link>
        ) : null}
      </section>

      {routine ? (
        <section aria-label="Your choices" className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface py-2 pr-2 pl-[18px]">
          <p className="m-0 text-[15px] text-ink-2">{summary}</p>
          <Link href={`/stretchbuilder?${query}&edit=1`} className="flex min-h-11 shrink-0 items-center rounded-xl border-[1.5px] border-ink px-4 font-bold text-ink no-underline">
            Edit
          </Link>
        </section>
      ) : null}

      {params && !routine && !editing ? (
        <p className="m-0 rounded-2xl border border-line bg-surface p-4">
          There aren&apos;t enough stretches for those choices. Add another area or stretch type.
        </p>
      ) : null}

      {routine ? (
        <Card title={routine.title} labelledBy="built" aside={<span className="font-mono text-[13px] text-ink-2">{routine.steps.length} stretches · about {routine.minutes} min</span>}>
          {routine.extras ? (
            <p className="m-0 text-[15px] text-ink-2">
              There aren&apos;t many stretches just for that area, so {routine.extras} full-body {routine.extras === 1 ? "stretch fills" : "stretches fill"} out the time.
            </p>
          ) : null}
          <ol className="m-0 flex list-none flex-col p-0">
            {routine.steps.map((s, i) => (
              <li key={`${s.slug}-${i}`} className="flex gap-3 border-t border-divider py-3">
                <span className="w-6 shrink-0 font-mono font-bold text-accent-text">{i + 1}</span>
                <span className="flex flex-col gap-0.5">
                  <span className="flex flex-wrap items-baseline gap-x-2">
                    <Link href={`/stretches/${s.slug}`} className="font-bold text-ink">{s.name}</Link>
                    <span className="font-mono text-[13px] text-ink-2">{s.dose}</span>
                  </span>
                  {s.tip ? <span className="text-[15px] text-ink-2">{s.tip}</span> : null}
                </span>
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap gap-2">
            {/* No prefetch: the address picks a new routine each time it's opened. */}
            <Link href={anotherHref} prefetch={false} className="flex min-h-11 items-center rounded-xl border-[1.5px] border-ink px-4 font-bold text-ink no-underline">
              Try a different one
            </Link>
            {previousHref ? (
              <Link href={previousHref} className="flex min-h-11 items-center rounded-xl px-2 font-semibold text-ink">
                Previous routine
              </Link>
            ) : null}
          </div>
        </Card>
      ) : null}

      {muscleMap ? <BodyMap map={muscleMap} stretch /> : null}

      {routine ? null : <form id="builder-form" action="/stretchbuilder" className="flex flex-col gap-4" aria-labelledby="choices">
        <h2 id="choices" className="sr-only">Your choices</h2>

        <fieldset className="m-0 flex flex-col gap-3 rounded-2xl border border-line bg-surface p-[18px]">
          <legend className="sr-only">Areas to stretch</legend>
          <p aria-hidden="true" className="m-0 text-[17px] font-bold">1. Areas to stretch</p>
          <div className="flex flex-wrap gap-2">
            {STRETCH_FOCUSES.map((f) => (
              <label key={f.code} className={chip}>
                <input type="checkbox" name="focus" value={f.code} defaultChecked={focus.has(f.code)} className="sr-only" />
                {f.label}
              </label>
            ))}
          </div>
          <p className="m-0 text-[13px] text-ink-2">Pick one or more.</p>
          <ExclusiveAll name="focus" all="full" />
        </fieldset>

        <fieldset className="m-0 flex flex-col gap-3 rounded-2xl border border-line bg-surface p-[18px]">
          <legend className="sr-only">Time</legend>
          <p aria-hidden="true" className="m-0 text-[17px] font-bold">2. Time</p>
          <div className="grid grid-cols-5 gap-1 rounded-xl bg-surface-muted p-1">
            {STRETCH_MINUTES.map((m) => (
              <label key={m} className={segment}>
                <input type="radio" name="t" value={m} defaultChecked={(params?.minutes ?? 10) === m} className="sr-only" />
                {m}
              </label>
            ))}
          </div>
          <p className="m-0 text-[13px] text-ink-2">Minutes, including time to get into each stretch.</p>
        </fieldset>

        <fieldset className="m-0 flex flex-col gap-3 rounded-2xl border border-line bg-surface p-[18px]">
          <legend className="sr-only">Stretch types</legend>
          <p aria-hidden="true" className="m-0 text-[17px] font-bold">3. Stretch types</p>
          <div className="flex flex-wrap gap-2">
            {STRETCH_TYPES.map((t) => (
              <label key={t.code} className={chip}>
                <input type="checkbox" name="type" value={t.code} defaultChecked={types.has(t.code)} className="sr-only" />
                {t.label}
              </label>
            ))}
          </div>
          <ul className="m-0 flex list-none flex-col gap-0.5 p-0 text-[13px] text-ink-2">
            {STRETCH_TYPES.map((t) => (
              <li key={t.code}><strong className="text-ink">{t.label}:</strong> {t.help}</li>
            ))}
          </ul>
        </fieldset>

        <fieldset className="m-0 flex flex-col gap-3 rounded-2xl border border-line bg-surface p-[18px]">
          <legend className="sr-only">Level</legend>
          <p aria-hidden="true" className="m-0 text-[17px] font-bold">4. Level</p>
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-surface-muted p-1">
            {STRETCH_LEVELS.map((l) => (
              <label key={l.code} className={`${segment} font-sans text-sm`}>
                <input type="radio" name="lvl" value={l.code} defaultChecked={(params?.level ?? "i") === l.code} className="sr-only" />
                {l.label}
              </label>
            ))}
          </div>
          <p className="m-0 text-[13px] text-ink-2">Sets how long each stretch is held.</p>
        </fieldset>

      </form>}

      <BottomBar>
        {routine ? (
          <Link href={`/stretchbuilder/go?${query}`} className={primaryAction}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="13" r="8" />
              <path d="M12 9v4l2.5 2.5M9 2h6" />
            </svg>
            Start follow-along
          </Link>
        ) : (
          <button type="submit" form="builder-form" className={primaryAction}>
            Build my routine
          </button>
        )}
      </BottomBar>
    </div>
  );
}
