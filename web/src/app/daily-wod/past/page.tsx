import type { Metadata } from "next";
import Link from "next/link";
import { DoneMark } from "@/components/daily/DoneMark";
import { bodyFocusLabel, getDaily20, pastDays, todayEastern } from "@/lib/daily";
import { levelLabel } from "@/lib/labels";

export const metadata: Metadata = {
  title: "Past Daily 20s",
  description: "Every past Daily 20, the free 20-minute workout from HomeWODRx. Pick any day and do it.",
  alternates: { canonical: "https://homewodrx.com/daily-wod/past" },
};

export const revalidate = 3600;

function dayLabel(date: string) {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
}
function monthLabel(date: string) {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
}

export default async function PastDailyPage() {
  const days = pastDays(todayEastern());
  const wods = await Promise.all(days.map((d) => getDaily20(d)));
  const months = new Map<string, { date: string; i: number }[]>();
  days.forEach((date, i) => {
    const key = monthLabel(date);
    months.set(key, [...(months.get(key) ?? []), { date, i }]);
  });

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4 px-4 pt-5 pb-8">
      <div className="flex flex-col gap-1">
        <h1 className="m-0 text-[32px] leading-tight font-extrabold tracking-tight">Past Daily 20s</h1>
        <p className="m-0 text-[15px] text-ink-2">
          Every past Daily 20, free. <Link href="/daily-wod" className="font-semibold text-accent-text">Today&apos;s is here.</Link>
        </p>
      </div>
      {[...months].map(([month, list]) => (
        <section key={month} className="flex flex-col rounded-2xl border border-line bg-surface p-4">
          <h2 className="m-0 mb-1 text-lg font-bold">{month}</h2>
          <ul className="m-0 flex list-none flex-col p-0">
            {list.map(({ date, i }) => {
              const w = wods[i];
              return (
                <li key={date} className="border-t border-divider">
                  <Link href={`/daily-wod/${date}`} className="flex flex-col gap-0.5 py-3 text-ink no-underline">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="font-bold">{dayLabel(date)}</span>
                      {w ? <span className="font-mono text-[13px] text-ink-2">{w.formatLabel} · {bodyFocusLabel(w.bodyFocus)} · {levelLabel(w.difficulty)}</span> : null}
                      <DoneMark date={date} />
                    </span>
                    {w ? <span className="text-sm text-ink-2">{w.rows.map((r) => r.movement).join(", ")}</span> : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
