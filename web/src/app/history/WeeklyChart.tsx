"use client";

import Link from "next/link";
import { useState } from "react";
import { Card } from "@/components/Card";
import { addDays, entryHref, entrySummary, entryTitle, shortDate, type LogEntry, type WeekActivity } from "@/lib/log";
import { colorVar, entryActivityKey, keyLabel, type ActivityColor } from "@/lib/activityColors";

// Weekly activity: one bar per week, days trained (0–7), workouts and other activities
// stacked. Free: it shows how often you train. Improvement over time (PR progress, trends)
// is a separate, possibly premium, view (Decision Board F9/F11).

function weekLabel(monday: string) {
  const [y, m, d] = monday.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function plural(n: number, word: string) {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

function describe(w: WeekActivity, isThisWeek: boolean) {
  const when = isThisWeek ? "This week" : `Week of ${weekLabel(w.week)}`;
  if (!w.days) return `${when}: no days logged`;
  // Same words as the weekly line in Your log.
  const parts = [w.workouts ? plural(w.workouts, "workout") : "", w.activities ? plural(w.activities, "activity").replace("activitys", "activities") : ""].filter(Boolean);
  return `${when}: ${plural(w.days, "day")} (${parts.join(", ")})`;
}

const MAX = 7;
const H = 140; // px for 7 days

/**
 * Tapping a bar shows that week right under the chart, day by day (Rob, Dec 8: jumping down
 * to one day in Your log didn't match what was tapped).
 */
export function WeeklyChart({ weeks: allWeeks, byDay, colors, entries }: { weeks: WeekActivity[]; byDay: Map<string, LogEntry[]>; colors: Map<string, ActivityColor>; entries: LogEntry[] }) {
  const [active, setActive] = useState<number | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  // Start at the first week with anything logged, so nobody sees empty weeks from before
  // they joined. Bars keep their 12-week width and fill in from the left as weeks pass.
  const first = allWeeks.findIndex((w) => w.days > 0);
  const weeks = allWeeks.slice(first < 0 ? allWeeks.length - 1 : first);
  const slots = allWeeks.length;
  // A fixed grid of 12 week columns; only the weeks since you started are filled, from the left.
  const grid = { gridTemplateColumns: `repeat(${slots}, minmax(0, 1fr))` };
  const totals = weeks.map((w) => w.days);
  // Average only the weeks since the first one with anything logged, so weeks before
  // someone joined don't drag it down (3 days in your first week reads 3.0, not 0.3).
  const started = totals.findIndex((t) => t > 0);
  const span = started < 0 ? 0 : weeks.length - started;
  const avg = span ? totals.reduce((a, b) => a + b, 0) / span : 0;
  const hasActivities = weeks.some((w) => w.activityDays > 0);
  // Each kind of activity in its own color, most-logged first, in every bar and the legend.
  const kindTotals = new Map<string, number>();
  for (const w of weeks) for (const [k, n] of Object.entries(w.activityKinds)) kindTotals.set(k, (kindTotals.get(k) ?? 0) + n);
  const kinds = [...kindTotals.keys()].sort((a, b) => kindTotals.get(b)! - kindTotals.get(a)!);
  const colorOf = (k: string) => colorVar(colors.get(k) ?? "blue");
  const last = weeks.length - 1;
  const selected = picked ?? last;
  const shown = active ?? selected;
  const selectedWeek = weeks[selected];
  const weekDays = Array.from({ length: 7 }, (_, d) => addDays(selectedWeek.week, d)).filter((d) => byDay.has(d));

  return (
    <Card
      title="Weekly activity"
      labelledBy="weekly-activity"
      aside={<span className="font-mono text-[13px] text-ink-2">{weeks.length === slots ? `Last ${slots} weeks` : "Since you started"}</span>}
    >
      <div className="flex items-baseline gap-2">
        <span className="font-mono text-[28px] leading-none font-extrabold">{avg.toFixed(1)}</span>
        <span className="text-sm text-ink-2">
          {span === 1 ? "days so far in your first week" : span > 0 && weeks.length < slots ? "days a week on average since you started" : "days a week on average"}
        </span>
      </div>

      {/* The bar being pointed at (or this week) in words, so values never need a label on every bar. */}
      <p className="m-0 min-h-5 text-sm font-semibold" aria-live="polite">
        {describe(weeks[shown], shown === last)}
      </p>

      <div className="relative">
        {/* A recessive guide at 7 days, behind the bars. */}
        <div className="pointer-events-none absolute inset-x-0 top-0 border-t border-dashed border-line" />
        <span aria-hidden="true" className="pointer-events-none absolute -top-2 right-0 bg-surface pl-1 font-mono text-[11px] text-ink-3">7</span>
        <div className="grid items-end gap-1.5 border-b border-chip-line" style={{ ...grid, height: H }}>
          {weeks.map((w, i) => {
            const workoutH = (w.workoutDays / MAX) * H;
            const activityH = (w.activityDays / MAX) * H;
            const on = shown === i;
            const isSelected = selected === i && picked !== null;
            return (
              <button
                key={w.week}
                type="button"
                disabled={!w.days}
                aria-label={w.days ? `${describe(w, i === last)}. Show this week` : describe(w, i === last)}
                aria-pressed={w.days ? selected === i : undefined}
                className="flex h-full w-full flex-col justify-end rounded-t-[4px] border-0 bg-transparent p-0 enabled:cursor-pointer disabled:cursor-default"
                onPointerEnter={() => setActive(i)}
                onPointerLeave={() => setActive(null)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                onClick={() => setPicked(i)}
              >
                {/* Explicit widths: Safari shrinks empty blocks inside a <button> to nothing otherwise. */}
                <div className={`flex w-full flex-col gap-[2px] transition-opacity ${(active !== null || picked !== null) && !on ? "opacity-45" : ""} ${isSelected ? "outline-2 outline-offset-2 outline-ink" : ""} rounded-t-[4px]`}>
                  {/* Activities on top, one segment per kind, with a 2px gap between. */}
                  {kinds
                    .filter((k) => w.activityKinds[k])
                    .reverse()
                    .map((k, j, list) => {
                      // The container's 2px gaps come out of the activity part, shared by size.
                      const h = (w.activityKinds[k] / w.activityDays) * (activityH - 1 - 2 * (list.length - 1));
                      return <div key={k} className={`w-full ${j === 0 ? "rounded-t-[4px]" : ""}`} style={{ height: Math.max(h, 2), background: colorOf(k) }} />;
                    })}
                  {w.workoutDays ? (
                    <div className={`w-full bg-accent ${w.activityDays ? "" : "rounded-t-[4px]"}`} style={{ height: workoutH - (w.activityDays ? 1 : 0) }} />
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>
        {/* Labels sit under their own bars and may spill past a narrow column. */}
        <div className="mt-1 grid gap-1.5 font-mono text-[11px] whitespace-nowrap text-ink-3" style={grid} aria-hidden="true">
          {weeks.length >= 5 ? <span style={{ gridColumn: 1 }}>{weekLabel(weeks[0].week)}</span> : null}
          <span style={{ gridColumn: weeks.length }} className={weeks.length === 1 ? "justify-self-start" : "justify-self-end"}>This week</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-2" aria-hidden="true">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-[3px] bg-accent" />
          Workouts
        </span>
        {hasActivities
          ? kinds.map((k) => (
              <span key={k} className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: colorOf(k) }} />
                {keyLabel(k, entries)}
              </span>
            ))
          : null}
      </div>

      {/* The picked week (this week to start), day by day. */}
      <div aria-live="polite" className="flex flex-col gap-2 border-t border-divider pt-3">
        <h3 className="m-0 text-[15px] font-bold">{selected === last ? "This week" : `Week of ${weekLabel(selectedWeek.week)}`}</h3>
        {weekDays.length ? (
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {weekDays.map((d) => (
              <li key={d} className="flex flex-col gap-0.5">
                <span className="text-sm font-semibold text-ink-2">{shortDate(d)}</span>
                {byDay.get(d)!.map((e) => (
                  <span key={e.id} className="flex flex-wrap items-center gap-x-2">
                    {e.source === "activity" ? <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: colorOf(entryActivityKey(e)) }} /> : null}
                    {entryHref(e) ? <Link href={entryHref(e)!} className="font-semibold text-ink">{entryTitle(e)}</Link> : <span className="font-semibold">{entryTitle(e)}</span>}
                    <span className="font-mono text-sm text-ink-2">{entrySummary(e)}</span>
                  </span>
                ))}
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0 text-[15px] text-ink-2">Nothing logged yet this week.</p>
        )}
        <p className="m-0 text-sm text-ink-2">Tap a bar to see another week.</p>
      </div>

      <table className="sr-only">
        <caption>Days trained each week, {weeks.length === slots ? `last ${slots} weeks` : "since you started"}</caption>
        <thead>
          <tr>
            <th scope="col">Week</th>
            <th scope="col">Days trained</th>
            <th scope="col">Workouts</th>
            <th scope="col">Activities</th>
          </tr>
        </thead>
        <tbody>
          {weeks.map((w, i) => (
            <tr key={w.week}>
              <th scope="row">{i === last ? "This week" : `Week of ${weekLabel(w.week)}`}</th>
              <td>{w.days}</td>
              <td>{w.workouts}</td>
              <td>{w.activities}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
