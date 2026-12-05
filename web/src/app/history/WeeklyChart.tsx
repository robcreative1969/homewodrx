"use client";

import { useState } from "react";
import { Card } from "@/components/Card";
import { addDays, entrySummary, entryTitle, localDay, shortDate, type LogEntry, type WeekActivity } from "@/lib/log";

// Activity: by default the days of this week (what you did each day, step back a week at a
// time); or, under Weeks, one bar per week, days trained (0–7), workouts and other activities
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

export function WeeklyChart({
  weeks: allWeeks,
  entriesOn,
  onPickDay,
}: {
  weeks: WeekActivity[];
  /** What was logged on a day (newest first), for the week's day-by-day list. */
  entriesOn: (day: string) => LogEntry[];
  /** Jump to a day in Your log. */
  onPickDay: (day: string) => void;
}) {
  const [active, setActive] = useState<number | null>(null);
  // Two views: the days of one week (the default, this week) or the 12-week bars.
  const [view, setView] = useState<"days" | "weeks">("days");
  const today = localDay();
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
  // The week shown in the days view, as an index into weeks (this week unless you step back).
  const [dayWeek, setDayWeek] = useState(last);
  const wi = Math.min(dayWeek, last);
  const shown = active ?? last;
  const toggle = (v: "days" | "weeks", label: string) => (
    <button
      type="button"
      aria-pressed={view === v}
      onClick={() => setView(v)}
      className={`flex h-9 items-center rounded-lg px-3 text-sm font-bold ${view === v ? "bg-ink text-ground" : "text-ink-2"}`}
    >
      {label}
    </button>
  );
  const arrow = "flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-ink disabled:opacity-40";

  return (
    <Card
      title="Activity"
      labelledBy="weekly-activity"
      aside={<span className="flex gap-1 rounded-xl border border-line p-0.5">{toggle("days", "Days")}{toggle("weeks", "Weeks")}</span>}
    >
      {view === "days" ? (
        <>
          <div className="flex items-center justify-between gap-2">
            <button type="button" className={arrow} onClick={() => setDayWeek(wi - 1)} disabled={wi <= 0} aria-label="Previous week">‹</button>
            <h3 className="m-0 text-[15px] font-bold" aria-live="polite">{wi === last ? "This week" : `Week of ${weekLabel(weeks[wi].week)}`}</h3>
            <button type="button" className={arrow} onClick={() => setDayWeek(wi + 1)} disabled={wi >= last} aria-label="Next week">›</button>
          </div>
          <p className="m-0 text-sm font-semibold">{describe(weeks[wi], wi === last).replace(/^[^:]+: /, "")}</p>
          <ul className="m-0 flex list-none flex-col p-0">
            {Array.from({ length: 7 }, (_, d) => addDays(weeks[wi].week, d)).map((day) => {
              const es = entriesOn(day);
              return (
                <li key={day} className="flex items-start gap-3 border-t border-divider py-2">
                  <span className={`w-[92px] shrink-0 pt-0.5 font-mono text-[13px] ${day === today ? "font-bold text-ink" : "text-ink-2"}`}>{day === today ? "Today" : shortDate(day)}</span>
                  {es.length ? (
                    <button type="button" onClick={() => onPickDay(day)} className="flex min-w-0 flex-1 flex-col gap-0.5 border-0 bg-transparent p-0 text-left text-ink">
                      {es.map((e) => (
                        <span key={e.id} className="flex items-baseline gap-2">
                          <span aria-hidden="true" className={`h-2.5 w-2.5 shrink-0 rounded-[3px] ${e.source === "activity" ? "bg-chart-2" : "bg-accent"}`} />
                          <span className="min-w-0">
                            <span className="font-semibold">{entryTitle(e)}</span>
                            <span className="font-mono text-[13px] text-ink-2"> {entrySummary(e)}</span>
                          </span>
                        </span>
                      ))}
                    </button>
                  ) : (
                    <span className="pt-0.5 text-sm text-ink-3">{day > today ? "" : "Rest"}</span>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="m-0 text-[13px] text-ink-2">Tap a day to see it in your log.</p>
        </>
      ) : (
        <>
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
                    aria-label={w.workoutDays + w.activityDays ? `${describe(w, i === last)}. Show the days` : describe(w, i === last)}
                    className="flex h-full flex-col justify-end rounded-t-[4px] border-0 bg-transparent p-0 enabled:cursor-pointer disabled:cursor-default"
                    onPointerEnter={() => setActive(i)}
                    onPointerLeave={() => setActive(null)}
                    onFocus={() => setActive(i)}
                    onBlur={() => setActive(null)}
                    onClick={() => {
                      setDayWeek(i);
                      setActive(null);
                      setView("days");
                    }}
                  >
                    <div className={`flex flex-col gap-[2px] transition-opacity ${active !== null && !on ? "opacity-45" : ""}`}>
                      {w.activityDays ? <div className="rounded-t-[4px] bg-chart-2" style={{ height: activityH - 1 }} /> : null}
                      {w.workoutDays ? (
                        <div className={`bg-accent ${w.activityDays ? "" : "rounded-t-[4px]"}`} style={{ height: workoutH - (w.activityDays ? 1 : 0) }} />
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
          <p className="m-0 text-[13px] text-ink-2">Tap a bar to see the days in that week.</p>
        </>
      )}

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
