"use client";

import Link from "next/link";
import { useState } from "react";
import { CalendarGrid } from "@/components/CalendarGrid";
import { primaryButton, secondaryButton } from "@/components/account/ui";
import { entryHref, entrySummary, entryTitle, shortDate, type LogEntry } from "@/lib/log";

/**
 * The Challenge month. Tapping a day shows it right here, under the calendar: what was
 * logged and that day's Daily 20, with a button to do it if it isn't done yet. Nothing
 * leaves the page until you choose to (Rob, Dec 8).
 */
export function ChallengeCalendar({
  cells,
  today,
  done,
  entries,
  wods,
  signedIn,
}: {
  cells: (string | null)[];
  today: string;
  /** Days that count as done for the challenge. */
  done: string[];
  entries: LogEntry[];
  /** Each day's Daily 20 in a few words: "For Time · Lower Body". */
  wods: Record<string, string>;
  signedIn: boolean;
}) {
  const doneSet = new Set(done);
  const inMonth = cells.includes(today);
  const [selected, setSelected] = useState<string | null>(inMonth ? today : null);

  return (
    <>
      <CalendarGrid
        cells={cells}
        today={today}
        marked={(d) => doneSet.has(d)}
        selected={selected}
        onSelect={setSelected}
        labelFor={(d) => `${shortDate(d)}${doneSet.has(d) ? ": done" : ""}. Show this day`}
      />
      <p className="m-0 text-sm text-ink-2">
        {signedIn ? "Filled days have a workout logged. " : ""}Tap a day to see it here.
      </p>
      {selected ? (
        <DayDetails key={selected} day={selected} dayDone={doneSet.has(selected)} today={today} entries={entries} wod={wods[selected]} signedIn={signedIn} />
      ) : null}
    </>
  );
}

function DayDetails({ day, dayDone, today, entries, wod, signedIn }: { day: string; dayDone: boolean; today: string; entries: LogEntry[]; wod?: string; signedIn: boolean }) {
  // A Daily 20 done later for this day counts for this day, so it shows here too.
  const logged = entries.filter((e) => e.date === day || (e.source === "daily20" && e.daily20_date === day));
  const daily20Done = logged.some((e) => e.source === "daily20" && e.daily20_date === day);
  const isToday = day === today;
  const href = isToday ? "/daily-wod" : `/daily-wod/${day}`;

  return (
    <div aria-live="polite" className="flex flex-col gap-3 border-t border-divider pt-3">
      <h3 className="m-0 text-[15px] font-bold">{isToday ? `Today, ${shortDate(day).replace(/^\w+, /, "")}` : shortDate(day)}</h3>

      {signedIn ? (
        logged.length ? (
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {logged.map((e) => (
              <li key={e.id} className="flex flex-col">
                {entryHref(e) ? (
                  <Link href={entryHref(e)!} className="font-semibold text-ink">{entryTitle(e)}</Link>
                ) : (
                  <span className="font-semibold">{entryTitle(e)}</span>
                )}
                <span className="font-mono text-sm text-ink-2">
                  {entrySummary(e)}
                  {e.date !== day ? ` · done ${shortDate(e.date)}` : ""}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0 text-[15px] text-ink-2">{isToday ? "Nothing logged yet today." : "Nothing logged this day."}</p>
        )
      ) : null}

      {wod ? (
        <div className="flex flex-col gap-2 rounded-xl bg-surface-muted px-3.5 py-3">
          <span className="text-sm">
            <span className="font-semibold">{isToday ? "Today's" : "This day's"} Daily 20:</span> {wod}
            {daily20Done ? " · done" : ""}
          </span>
          {daily20Done ? (
            <Link href={href} className="text-sm font-semibold text-accent-text">See the full workout</Link>
          ) : (
            <>
              {/* "Missed it?" only when nothing at all was logged that day (Rob, Dec 8). */}
              {!isToday && !dayDone ? <span className="text-sm text-ink-2">Missed it? Do it now and it still counts.</span> : null}
              <Link href={href} className={isToday ? primaryButton : secondaryButton}>
                {isToday ? "See today's Daily 20" : "See this Daily 20"}
              </Link>
            </>
          )}
        </div>
      ) : null}

      {signedIn && logged.length ? (
        <Link href="/history" className="text-sm font-semibold text-accent-text">Edit in History</Link>
      ) : null}
    </div>
  );
}
