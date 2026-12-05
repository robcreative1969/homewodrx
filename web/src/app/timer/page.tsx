import type { Metadata } from "next";
import Link from "next/link";
import { TIMER_FORMATS } from "@/lib/timerOptions";
import { TimerForm } from "./TimerForm";

export const metadata: Metadata = {
  title: "WOD Timer: Free AMRAP, EMOM, Tabata and Interval Timer",
  description: "A free workout timer for AMRAP, For Time, EMOM, Tabata and custom intervals, with beeps and a 3-2-1 countdown. Works on your phone, no app needed.",
  alternates: { canonical: "https://homewodrx.com/timer" },
};

export default function TimerPage() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 pt-5 pb-8">
      <div className="flex max-w-2xl flex-col gap-1">
        <h1 className="m-0 text-[32px] font-extrabold tracking-tight">WOD Timer</h1>
        <p className="m-0 text-ink-2">Pick a format and a length, then start. Beeps count you in and mark each minute or interval.</p>
      </div>
      <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
        {TIMER_FORMATS.map((t) => (
          <li key={t.mode} className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4">
            {/* The whole top of the card opens the format's own page. */}
            <Link href={`/timer/${t.slug}`} className="group -m-1 flex flex-col gap-1 rounded-xl p-1 text-ink no-underline">
              <div className="flex items-center justify-between gap-2">
                <h2 className="m-0 text-xl font-extrabold group-hover:underline">{t.label} timer</h2>
                <span aria-hidden="true" className="text-2xl leading-none text-ink-2">›</span>
              </div>
              <span className="text-sm text-ink-2">{t.help}</span>
              <span className="text-sm font-semibold text-accent-text group-hover:underline">Quick starts, tips and workouts</span>
            </Link>
            <div className="mt-auto">
              <TimerForm t={t} />
            </div>
          </li>
        ))}
        {/* Fills the sixth spot on laptops and points to the guided timer inside every workout. */}
        <li className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4">
          <div className="flex flex-col gap-1">
            <h2 className="m-0 text-xl font-extrabold">Time a workout</h2>
            <p className="m-0 text-sm text-ink-2">Every workout in the library and the WOD Builder has Start Timer. It shows each movement in turn, on the same clock.</p>
          </div>
          <div className="mt-auto flex flex-col gap-2">
            <Link href="/workouts" className="flex h-12 items-center justify-center rounded-xl border-[1.5px] border-chip-line font-bold text-ink no-underline">Browse workouts</Link>
            <Link href="/wodbuilder" className="flex h-12 items-center justify-center rounded-xl border-[1.5px] border-chip-line font-bold text-ink no-underline">Build a workout</Link>
          </div>
        </li>
      </ul>
    </div>
  );
}
