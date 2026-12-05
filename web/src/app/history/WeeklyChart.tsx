"use client";

import { useState } from "react";
import { Card } from "@/components/Card";
import type { WeekActivity } from "@/lib/log";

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
  const total = w.workoutDays + w.activityDays;
  const when = isThisWeek ? "This week" : `Week of ${weekLabel(w.week)}`;
  if (!total) return `${when}: no days logged`;
  const parts = [w.workoutDays ? plural(w.workoutDays, "workout day") : "", w.activityDays ? plural(w.activityDays, "activity day") : ""].filter(Boolean);
  return `${when}: ${plural(total, "day")} (${parts.join(", ")})`;
}

const MAX = 7;
const H = 140; // px for 7 days

export function WeeklyChart({ weeks: allWeeks, onPickWeek }: { weeks: WeekActivity[]; onPickWeek: (monday: string) => void }) {
  const [active, setActive] = useState<number | null>(null);
  // Start at the first week with anything logged, so nobody sees empty weeks from before
  // they joined. Bars keep their 12-week width and fill in from the left as weeks pass.
  const first = allWeeks.findIndex((w) => w.workoutDays + w.activityDays > 0);
  const weeks = allWeeks.slice(first < 0 ? allWeeks.length - 1 : first);
  const slots = allWeeks.length;
  // A fixed grid of 12 week columns; only the weeks since you started are filled, from the left.
  const grid = { gridTemplateColumns: `repeat(${slots}, minmax(0, 1fr))` };
  const totals = weeks.map((w) => w.workoutDays + w.activityDays);
  // Average only the weeks since the first one with anything logged, so weeks before
  // someone joined don't drag it down (3 days in your first week reads 3.0, not 0.3).
  const started = totals.findIndex((t) => t > 0);
  const span = started < 0 ? 0 : weeks.length - started;
  const avg = span ? totals.reduce((a, b) => a + b, 0) / span : 0;
  const hasActivities = weeks.some((w) => w.activityDays > 0);
  const last = weeks.length - 1;
  const shown = active ?? last;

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
            return (
              <button
                key={w.week}
                type="button"
                disabled={!(w.workoutDays + w.activityDays)}
                aria-label={w.workoutDays + w.activityDays ? `${describe(w, i === last)}. Show this week in your log` : describe(w, i === last)}
                className="flex h-full w-full flex-col justify-end rounded-t-[4px] border-0 bg-transparent p-0 enabled:cursor-pointer disabled:cursor-default"
                onPointerEnter={() => setActive(i)}
                onPointerLeave={() => setActive(null)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                onClick={() => onPickWeek(w.week)}
              >
                {/* Explicit widths: Safari shrinks empty blocks inside a <button> to nothing otherwise. */}
                <div className={`flex w-full flex-col gap-[2px] transition-opacity ${active !== null && !on ? "opacity-45" : ""}`}>
                  {w.activityDays ? <div className="w-full rounded-t-[4px] bg-chart-2" style={{ height: activityH - 1 }} /> : null}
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
        {hasActivities ? (
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[3px] bg-chart-2" />
            Runs, rides and other activities
          </span>
        ) : null}
      </div>

      <p className="m-0 text-sm text-ink-2">Tap a bar to see that week in your log.</p>

      <table className="sr-only">
        <caption>Days trained each week, {weeks.length === slots ? `last ${slots} weeks` : "since you started"}</caption>
        <thead>
          <tr>
            <th scope="col">Week</th>
            <th scope="col">Workout days</th>
            <th scope="col">Activity days</th>
          </tr>
        </thead>
        <tbody>
          {weeks.map((w, i) => (
            <tr key={w.week}>
              <th scope="row">{i === last ? "This week" : `Week of ${weekLabel(w.week)}`}</th>
              <td>{w.workoutDays}</td>
              <td>{w.activityDays}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
