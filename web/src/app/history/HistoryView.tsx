"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Fragment, useMemo, useState, useSyncExternalStore } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/Card";
import { primaryButton, secondaryButton } from "@/components/account/ui";
import {
  addDays,
  bestEntryIds,
  consistency,
  entryHref,
  entrySummary,
  entryTitle,
  exerciseSummary,
  localDay,
  shortDate,
  weeklyActivity,
  weekStart,
  type LogEntry,
} from "@/lib/log";
import { CalendarGrid } from "@/components/CalendarGrid";
import { colorMap, colorVar, entryActivityKey, type ActivityPrefs } from "@/lib/activityColors";
import { ActivityDialog } from "./ActivityDialog";
import { WeeklyChart } from "./WeeklyChart";
import { ActivitiesCard } from "./ActivitiesCard";

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];
const PAGE = 30; // days shown before "Show more"

function monthLabel(ym: string) {
  const [y, m] = ym.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

function shiftMonth(ym: string, n: number) {
  const [y, m] = ym.split("-").map(Number);
  const d = new Date(y, m - 1 + n, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

const noSubscribe = () => () => {};

export function HistoryView({ entries, activityPrefs }: { entries: LogEntry[]; activityPrefs: ActivityPrefs }) {
  // "Today" is the visitor's own day, so it's read in the browser, not on the server.
  const today = useSyncExternalStore(noSubscribe, () => localDay(), () => null);
  if (!today) return <div className="min-h-[420px]" aria-hidden="true" />;
  return <History entries={entries} today={today} activityPrefs={activityPrefs} />;
}

function History({ entries, today, activityPrefs }: { entries: LogEntry[]; today: string; activityPrefs: ActivityPrefs }) {
  const router = useRouter();
  const stats = useMemo(() => consistency(entries, today), [entries, today]);
  const bests = useMemo(() => bestEntryIds(entries), [entries]);
  const weeks = useMemo(() => weeklyActivity(entries, today), [entries, today]);
  // Each kind of activity has its own color (Rob, Dec 20).
  const colors = useMemo(() => colorMap(entries, activityPrefs), [entries, activityPrefs]);
  const [month, setMonth] = useState(today.slice(0, 7));
  const [shown, setShown] = useState(PAGE);
  // false, or the day the new activity starts on.
  const [logging, setLogging] = useState<string | false>(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [editing, setEditing] = useState<LogEntry | null>(null);
  // The day picked on the calendar: shown right under it, so the page doesn't jump (Rob, Dec 8).
  const [selected, setSelected] = useState(today);

  const byDay = useMemo(() => {
    const map = new Map<string, LogEntry[]>();
    for (const e of entries) map.set(e.date, [...(map.get(e.date) ?? []), e]);
    return map;
  }, [entries]);
  const days = [...byDay.keys()]; // newest first, as the page sorted them

  /** Your log is grouped by week; each week's header says how many days you trained. */
  function weekHeading(monday: string) {
    const thisWeek = weekStart(today);
    const label = monday === thisWeek ? "This week" : monday === addDays(thisWeek, -7) ? "Last week" : `Week of ${shortDate(monday).replace(/^\w+, /, "")}`;
    // Days trained, then every entry counted (Rob, Dec 9: a hike on a Daily 20 day went
    // uncounted when each day was filed as either a workout day or an activity day).
    let days = 0;
    let workout = 0;
    let activity = 0;
    for (let d = 0; d < 7; d++) {
      const es = byDay.get(addDays(monday, d));
      if (!es) continue;
      days++;
      for (const e of es) {
        if (e.source === "activity") activity++;
        else workout++;
      }
    }
    const n = (k: number, w: string) => `${k} ${w}${k === 1 ? "" : "s"}`;
    const parts = [workout ? n(workout, "workout") : "", activity ? n(activity, "activity").replace("activitys", "activities") : ""].filter(Boolean);
    return { label, summary: `${n(days, "day")} (${parts.join(", ")})` };
  }

  // The month grid starts on a Monday, with blanks before the 1st.
  const first = `${month}-01`;
  const lead = (new Date(Number(month.slice(0, 4)), Number(month.slice(5)) - 1, 1).getDay() + 6) % 7;
  const cells: (string | null)[] = Array.from({ length: lead }, () => null);
  for (let d = first; d.startsWith(month); d = addDays(d, 1)) cells.push(d);
  // Go back up to a year (further if something older is logged), so past days can be
  // filled in; forward stops at this month.
  const yearBack = shiftMonth(today.slice(0, 7), -12);
  const oldest = (days.at(-1) ?? today).slice(0, 7);
  const firstMonth = oldest < yearBack ? oldest : yearBack;

  function row(e: LogEntry) {
    const href = entryHref(e);
    return (
      <li key={e.id} className="flex items-center justify-between gap-3 border-t border-divider py-3">
        <span className="flex min-w-0 flex-col">
          <span className="flex items-center gap-2">
            {e.source === "activity" ? (
              <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: colorVar(colors.get(entryActivityKey(e)) ?? "blue") }} />
            ) : null}
            {href ? (
              <Link href={href} className="font-bold text-ink">{entryTitle(e)}</Link>
            ) : (
              <span className="font-bold">{entryTitle(e)}</span>
            )}
          </span>
          <span className="flex flex-wrap items-center gap-2 font-mono text-sm text-ink-2">
            {entrySummary(e)}
            {bests.has(e.id) ? (
              <span className="rounded-full bg-accent px-2 py-0.5 font-sans text-xs font-bold text-accent-ink">Best</span>
            ) : null}
          </span>
          {e.source === "custom" && e.exercises?.length ? (
            <ul className="m-0 mt-1 flex list-none flex-col gap-0.5 p-0 text-sm">
              {e.exercises.map((x, i) => (
                <li key={i}>
                  <span className="font-semibold">{x.name}</span>
                  <span className="text-ink-2">: {exerciseSummary(x)}</span>
                </li>
              ))}
            </ul>
          ) : null}
          {/* Line breaks kept, so the minute-by-minute lines read one movement per line (Rob, Dec 21). */}
          {e.notes ? <span className="text-sm whitespace-pre-line text-ink-2">{e.notes}</span> : null}
        </span>
        <span className="flex shrink-0 items-center">
          <button
            type="button"
            // Your own workouts have their own page; everything else edits in the dialog.
            onClick={() => (e.source === "custom" ? router.push(`/log-workout?id=${e.id}`) : setEditing(e))}
            className="flex h-11 items-center rounded-xl px-2 text-sm font-semibold text-ink-2"
            aria-label={`Edit ${entryTitle(e)} on ${shortDate(e.date)}`}
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => remove(e)}
            disabled={deleting === e.id}
            className="flex h-11 items-center rounded-xl px-2 text-sm font-semibold text-ink-2 disabled:opacity-50"
            aria-label={`Delete ${entryTitle(e)} on ${shortDate(e.date)}`}
          >
            {deleting === e.id ? "Deleting…" : "Delete"}
          </button>
        </span>
      </li>
    );
  }

  const dayName = (d: string) => (d === today ? "Today" : d === addDays(today, -1) ? "Yesterday" : shortDate(d));
  const selectedEntries = byDay.get(selected) ?? [];

  async function remove(e: LogEntry) {
    if (!window.confirm(`Delete ${entryTitle(e)} on ${shortDate(e.date)}? This can't be undone.`)) return;
    setDeleting(e.id);
    const { error } = await createClient().from("results").delete().eq("id", e.id);
    setDeleting(null);
    if (error) return window.alert("That didn't delete. Check your connection and try again.");
    router.refresh();
  }

  return (
    // Phones and tablets: one column, in this order: Log an activity, Consistency, calendar,
    // weekly chart, your log. Laptops and up: the summary (Consistency, weekly chart) on the
    // left; finding things (calendar, then your log) on the right. The column wrappers are
    // display: contents below lg, so the order-* classes set the one-column order.
    <div className="flex flex-col gap-4 lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-6 lg:gap-y-4">
      {/* The main thing people come here to do, so it comes first. */}
      <div className="order-1 flex flex-col gap-2 sm:flex-row lg:order-first lg:col-span-2 lg:w-full lg:max-w-xl">
        <Link href="/log-workout" className={primaryButton}>
          Log your own workout
        </Link>
        <button type="button" onClick={() => setLogging(today)} className={secondaryButton}>
          Log an activity
        </button>
        {logging ? (
          <ActivityDialog
            date={logging}
            prefs={activityPrefs}
            colors={colors}
            onDone={() => {
              setLogging(false);
              router.refresh();
            }}
            onClose={() => setLogging(false)}
          />
        ) : null}
        {editing ? (
          <ActivityDialog
            key={editing.id}
            entry={editing}
            prefs={activityPrefs}
            colors={colors}
            onDone={() => {
              setEditing(null);
              router.refresh();
            }}
            onClose={() => setEditing(null)}
          />
        ) : null}
      </div>

      <div className="contents lg:flex lg:flex-col lg:gap-4">
      <div className="order-2">
      <Card title="Consistency" labelledBy="consistency">
        <div className="flex items-end justify-between gap-4">
          <div className="flex flex-col">
            <span className="font-mono text-[56px] leading-none font-extrabold tracking-tight">{stats.weekStreak}</span>
            <span className="font-semibold">{stats.weekStreak === 1 ? "week" : "weeks"} in a row</span>
            <span className="text-[13px] text-ink-2">Weeks with at least one logged day</span>
          </div>
          <div className="flex flex-col items-end text-right">
            <span className="font-mono text-2xl font-extrabold">{stats.dayStreak}</span>
            <span className="text-sm text-ink-2">{stats.dayStreak === 1 ? "day" : "days"} in a row</span>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-ink-2">This week</span>
          <ol className="m-0 grid list-none grid-cols-7 gap-1.5 p-0">
            {stats.thisWeek.map((d, i) => (
              <li key={d.day} className="flex flex-col items-center gap-1">
                <span className={`text-xs ${d.isToday ? "font-bold text-ink" : "text-ink-3"}`}>{WEEKDAYS[i]}</span>
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-full border-[1.5px] ${
                    d.logged ? "border-accent bg-accent text-accent-ink" : d.isToday ? "border-ink" : d.future ? "border-line" : "border-chip-line"
                  }`}
                >
                  {d.logged ? <span aria-hidden="true">✓</span> : null}
                  <span className="sr-only">{`${shortDate(d.day)}: ${d.logged ? "logged" : "nothing logged"}`}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>

        <dl className="m-0 grid grid-cols-3 gap-2 border-t border-divider pt-3 text-sm">
          <div className="flex flex-col"><dt className="text-ink-3">This month</dt><dd className="m-0 font-mono font-bold">{stats.daysThisMonth} {stats.daysThisMonth === 1 ? "day" : "days"}</dd></div>
          <div className="flex flex-col"><dt className="text-ink-3">This year</dt><dd className="m-0 font-mono font-bold">{stats.daysThisYear} {stats.daysThisYear === 1 ? "day" : "days"}</dd></div>
          <div className="flex flex-col"><dt className="text-ink-3">All logged</dt><dd className="m-0 font-mono font-bold">{stats.totalEntries}</dd></div>
        </dl>
      </Card>
      </div>
      <div className="order-4">
        <WeeklyChart weeks={weeks} byDay={byDay} colors={colors} entries={entries} />
        <div className="mt-4">
          <ActivitiesCard entries={entries} prefs={activityPrefs} colors={colors} />
        </div>
      </div>
      </div>

      <div className="contents lg:flex lg:flex-col lg:gap-4">
      <div className="order-3">
      <Card
        title={monthLabel(month)}
        labelledBy="calendar"
        aside={
          <span className="flex gap-1.5">
            {month !== today.slice(0, 7) || selected !== today ? (
              <button type="button" onClick={() => { setMonth(today.slice(0, 7)); setSelected(today); }} className="flex h-11 items-center justify-center rounded-xl border border-line bg-surface px-3 text-sm font-semibold text-ink">Today</button>
            ) : null}
            <button type="button" onClick={() => setMonth(shiftMonth(month, -1))} disabled={month <= firstMonth} aria-label="Previous month" className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-surface text-ink disabled:opacity-40">‹</button>
            <button type="button" onClick={() => setMonth(shiftMonth(month, 1))} disabled={month >= today.slice(0, 7)} aria-label="Next month" className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-surface text-ink disabled:opacity-40">›</button>
          </span>
        }
      >
        <CalendarGrid
          cells={cells}
          today={today}
          marked={(d) => byDay.has(d)}
          selected={selected}
          onSelect={setSelected}
          labelFor={(d) => `${shortDate(d)}${byDay.has(d) ? ": logged" : ""}. Show this day`}
        />
        <div aria-live="polite" className="flex flex-col border-t border-divider pt-3">
          <h3 className="m-0 text-[15px] font-bold">{dayName(selected)}</h3>
          {selectedEntries.length ? (
            <ul className="m-0 mt-1 flex list-none flex-col p-0">{selectedEntries.map(row)}</ul>
          ) : (
            <p className="m-0 mt-1 text-[15px] text-ink-2">{selected === today ? "Nothing logged yet today." : "Nothing logged this day."}</p>
          )}
          {/* Today has the log buttons at the top; past days get their own. */}
          {selected !== today ? (
            <span className="mt-2 flex flex-wrap gap-x-4">
              <Link href={`/log-workout?date=${selected}`} className="flex min-h-11 items-center text-sm font-semibold text-accent-text">
                Log a workout for {shortDate(selected)}
              </Link>
              <button type="button" onClick={() => setLogging(selected)} className="flex min-h-11 items-center text-sm font-semibold text-accent-text">
                Log an activity for {shortDate(selected)}
              </button>
            </span>
          ) : null}
        </div>
      </Card>
      </div>

      <div className="order-5">
      {days.length ? (
        <section aria-labelledby="log-list" className="flex flex-col gap-3">
          <h2 id="log-list" className="m-0 px-1 text-lg font-bold">Your log</h2>
          {days.slice(0, shown).map((day, i, list) => {
            const monday = weekStart(day);
            const head = i === 0 || weekStart(list[i - 1]) !== monday ? weekHeading(monday) : null;
            return (
            <Fragment key={day}>
            {head ? (
              <h3 className={`m-0 flex flex-wrap items-baseline justify-between gap-x-3 px-1 ${i ? "pt-2" : ""}`}>
                <span className="text-[15px] font-bold">{head.label}</span>
                <span className="font-mono text-[13px] font-normal text-ink-2">{head.summary}</span>
              </h3>
            ) : null}
            <div
              className="flex flex-col rounded-2xl border border-line bg-surface px-[18px] py-2"
            >
              <h4 className="m-0 py-2 text-sm font-semibold text-ink-2">{dayName(day)}</h4>
              <ul className="m-0 flex list-none flex-col p-0">
                {byDay.get(day)!.map(row)}
              </ul>
            </div>
            </Fragment>
            );
          })}
          {days.length > shown ? (
            <button type="button" onClick={() => setShown(shown + PAGE)} className={secondaryButton}>
              Show more
            </button>
          ) : null}
        </section>
      ) : (
        <Card>
          <p className="m-0 text-[15px] text-ink-2">
            Nothing logged yet. Tap Mark as done on any workout, or use the buttons at the top to log your own workout or a run, walk or ride.
          </p>
          <Link href="/daily-wod" className={secondaryButton}>Go to The Daily 20</Link>
        </Card>
      )}
      </div>
      </div>
    </div>
  );
}
