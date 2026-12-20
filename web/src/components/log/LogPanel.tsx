"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { challengeFor } from "@/lib/challenges";
import { field, FormError, label, primaryButton, secondaryButton } from "@/components/account/ui";
import {
  bestEntry,
  entrySummary,
  formatDuration,
  LOG_COLUMNS,
  breakdownLines,
  localDay,
  maskCells,
  stoppedLine,
  roundsDisplay,
  rxLabels,
  type MinuteGrid,
  shortDate,
  type LogEntry,
  type LogTarget,
} from "@/lib/log";
import { StoppedEarly } from "./RepGridFields";

type Prefill = { seconds?: number; rounds?: number; reps?: number };

/**
 * A score from workout mode, kept in this browser while someone logs in or signs up, so
 * it's filled in when they land back on the workout (Rob, Dec 6). Kept for a day.
 */
const PENDING_KEY = "hwrx-pending-log";
const PENDING_HOURS = 24;

function targetKey(t: LogTarget) {
  return t.source === "library" ? `library:${t.slug}` : t.source === "daily20" ? `daily20:${t.date}` : `builder:${t.query ?? ""}`;
}

function keepPending(t: LogTarget, prefill: Prefill) {
  try {
    localStorage.setItem(PENDING_KEY, JSON.stringify({ key: targetKey(t), prefill, at: Date.now() }));
  } catch {}
}

function readPending(t: LogTarget): Prefill | null {
  try {
    const p = JSON.parse(localStorage.getItem(PENDING_KEY) ?? "null") as { key?: string; prefill?: Prefill; at?: number } | null;
    if (!p?.prefill || !p.at) return null;
    if (Date.now() - p.at > PENDING_HOURS * 3600_000) {
      localStorage.removeItem(PENDING_KEY);
      return null;
    }
    return p.key === targetKey(t) ? p.prefill : null;
  } catch {
    return null;
  }
}

function clearPending() {
  try {
    localStorage.removeItem(PENDING_KEY);
  } catch {}
}

const small = "h-12 w-full rounded-xl border-[1.5px] border-chip-line bg-surface px-3 text-center font-mono text-lg text-ink";

/**
 * "Mark as done" with an optional score, for a library workout, The Daily 20 or a WOD
 * Builder workout. Reads the session in the browser, so the pages around it stay cached.
 */
export function LogPanel({
  target,
  prefill,
  heading = "Log it",
  next,
  grid,
  scoreless = false,
  onSaved,
}: {
  target: LogTarget;
  prefill?: Prefill;
  heading?: string;
  /** Where to come back to after signing up or logging in. Defaults to this page. */
  next?: string;
  /** An EMOM's minutes: reps are typed minute by minute and added up. */
  grid?: MinuteGrid | null;
  /** A follow-along video lists no movements, so no score boxes or Rx choice: just done, a note and the date. */
  scoreless?: boolean;
  /** Called with the score as saved (null for "done" with no score). */
  onSaved?: (display: string | null) => void;
}) {
  const pathname = usePathname();
  const [userId, setUserId] = useState<string | null | undefined>(undefined);
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [open, setOpen] = useState(Boolean(prefill));
  // Whole seconds, rounded down like the timer's clock, so the logged time matches the
  // time on screen (Rob, Dec 9: the timer showed 7:06 and the log said 7:07).
  const prefillSecs = prefill?.seconds != null ? Math.floor(prefill.seconds) : null;
  const [min, setMin] = useState(prefillSecs != null ? String(Math.floor(prefillSecs / 60)) : "");
  const [sec, setSec] = useState(prefillSecs != null ? String(prefillSecs % 60).padStart(2, "0") : "");
  const [rounds, setRounds] = useState(prefill?.rounds != null ? String(prefill.rounds) : "");
  const [reps, setReps] = useState(prefill?.reps ? String(prefill.reps) : "");
  const [rx, setRx] = useState(true);
  const [notes, setNotes] = useState("");
  const [date, setDate] = useState(localDay());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [savedDisplay, setSavedDisplay] = useState<string | null>(null);
  // A score brought back from workout mode after logging in.
  const [restored, setRestored] = useState(false);
  const panel = useRef<HTMLElement>(null);
  const perMinute = target.score === "reps" && grid?.length ? grid : null;
  const stationSecs = perMinute?.[0]?.stationSeconds ?? null;
  const tabata = perMinute?.[0]?.unit === "round" && !stationSecs;
  // One box per minute, starting at the target reps.
  const startCells = () => (perMinute ?? []).map((m) => m.minutes.map(() => (m.target != null ? String(m.target) : "")));
  const [cells, setCells] = useState<string[][]>(startCells);
  // Stopped early: minutes after this one count as nothing (Rob, Dec 21).
  const [stoppedAt, setStoppedAt] = useState<number | null>(null);
  const live = perMinute ? maskCells(perMinute, cells, stoppedAt) : cells;
  // A movement's score: its reps added up, or its lowest round for classic Tabata.
  const moveTotals = live.map((row, i) =>
    perMinute?.[i]?.scoreBy === "lowest"
      ? row.some((c) => c.trim()) ? Math.min(...row.filter((c) => c.trim()).map(Number)) : 0
      : row.reduce((sum, c) => sum + (Number(c) || 0), 0),
  );
  const lowestScoring = perMinute?.some((m) => m.scoreBy === "lowest") ?? false;
  /** For a rep range, a plain word on how today went. Today only; comparisons over time are premium. */
  const rangeNote = (i: number) => {
    const r = perMinute?.[i]?.range;
    const got = (live[i] ?? []).filter((c) => c.trim()).map(Number);
    if (!r || !got.length || !touched.has(i)) return null;
    if (got.some((n) => n < r[0])) return "Scaled today. You kept moving.";
    if (got.every((n) => n >= r[1])) return "Top of the range. Strong day.";
    return "In range every minute.";
  };
  const gridTotal = moveTotals.reduce((a, b) => a + b, 0);
  // Movements whose boxes the person has changed: the range note waits for real numbers.
  const [touched, setTouched] = useState<Set<number>>(() => new Set());
  function setCell(i: number, j: number, v: string) {
    setTouched((t) => (t.has(i) ? t : new Set(t).add(i)));
    setCells((prev) => prev.map((row, a) => (a === i ? row.map((c, b) => (b === j ? v.replace(/\D/g, "").slice(0, 3) : c)) : row)));
  }

  const load = useCallback(async (uid: string) => {
    // A builder workout is the same workout only when its builder link matches (a saved one done again).
    if (target.source === "builder" && !target.query) return;
    let q = createClient().from("results").select(LOG_COLUMNS).eq("user_id", uid);
    q =
      target.source === "library"
        ? q.eq("benchmark_slug", target.slug)
        : target.source === "daily20"
          ? q.eq("daily20_date", target.date).eq("source", "daily20")
          : q.eq("source", "builder").eq("builder_query", target.query!.slice(0, 500));
    const { data } = await q.order("date", { ascending: false }).order("created_at", { ascending: false }).limit(100);
    setEntries((data as LogEntry[] | null) ?? []);
  }, [target]);

  useEffect(() => {
    createClient().auth.getSession().then(({ data }) => {
      const uid = data.session?.user.id ?? null;
      setUserId(uid);
      if (uid) load(uid);
      if (!uid && prefill) keepPending(target, prefill);
      if (uid && !prefill) {
        const kept = readPending(target);
        if (kept) {
          if (kept.seconds != null) {
            const k = Math.floor(kept.seconds);
            setMin(String(Math.floor(k / 60)));
            setSec(String(k % 60).padStart(2, "0"));
          }
          if (kept.rounds != null) setRounds(String(kept.rounds));
          if (kept.reps) setReps(String(kept.reps));
          setOpen(true);
          setRestored(true);
          requestAnimationFrame(() => panel.current?.scrollIntoView({ behavior: "smooth", block: "center" }));
        }
      }
    });
    // Runs once: the target and prefill don't change while the panel is up.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [load]);

  /** The score typed in, or null for "done" with no score. A string is a problem to show. */
  function readScore(): string | null | { display: string; seconds?: number; rounds?: number; reps?: number } {
    if (!open || scoreless) return null;
    if (target.score === "time") {
      if (!min.trim() && !sec.trim()) return null;
      const m = Number(min || 0);
      const s = Number(sec || 0);
      if (!Number.isInteger(m) || !Number.isInteger(s) || m < 0 || s < 0 || s > 59) return "Type minutes, and seconds from 0 to 59.";
      const total = m * 60 + s;
      if (total <= 0) return null;
      return { display: formatDuration(total), seconds: total };
    }
    if (target.score === "rounds") {
      if (!rounds.trim() && !reps.trim()) return null;
      const r = Number(rounds || 0);
      const p = Number(reps || 0);
      if (!Number.isInteger(r) || !Number.isInteger(p) || r < 0 || p < 0) return "Type whole numbers for rounds and reps.";
      return { display: roundsDisplay(r, p), rounds: r, reps: p };
    }
    if (perMinute) {
      if (live.every((row) => row.every((c) => !c.trim()))) return null;
      return { display: `${gridTotal} reps`, reps: gridTotal };
    }
    if (!reps.trim()) return null;
    const p = Number(reps);
    if (!Number.isInteger(p) || p < 0) return "Type a whole number of reps.";
    return { display: `${p} reps`, reps: p };
  }

  /** The minute-by-minute reps, kept with the note so History shows how each movement went. */
  function withBreakdown(note: string, score: unknown) {
    if (!perMinute || !score || typeof score !== "object") return note;
    const lines = breakdownLines(perMinute, live, moveTotals, stoppedAt);
    return [note, stoppedLine(perMinute, stoppedAt), lines.join("\n")].filter(Boolean).join("\n\n").slice(0, 1000);
  }

  async function save() {
    if (!userId) return;
    const score = readScore();
    if (typeof score === "string") return setError(score);
    if (notes.length > 1000) return setError("Keep the note under 1,000 characters.");
    setBusy(true);
    setError(null);
    const supabase = createClient();
    const { data: profile } = await supabase.from("profiles").select("username").eq("id", userId).maybeSingle();
    const row = {
      user_id: userId,
      username: profile?.username ?? "",
      source: target.source,
      title: target.title,
      benchmark_slug: target.source === "library" ? target.slug : null,
      daily20_date: target.source === "daily20" ? target.date : null,
      // The builder link, so History can open this workout again (column added in step 3).
      ...(target.source === "builder" && target.query ? { builder_query: target.query.slice(0, 500) } : {}),
      score_display: score?.display ?? null,
      score_seconds: score?.seconds ?? null,
      score_rounds: score?.rounds ?? null,
      score_reps: score?.reps ?? null,
      is_rx: score ? rx : null,
      notes: withBreakdown(notes.trim(), score) || null,
      date: date || localDay(),
    };
    const { error: err } = await supabase.from("results").insert(row);
    setBusy(false);
    if (err) return setError("That didn't save. Check your connection and try again.");
    clearPending();
    setRestored(false);
    setSaved(true);
    setSavedDisplay(row.score_display);
    onSaved?.(row.score_display);
    load(userId);
  }

  function again() {
    setSaved(false);
    setOpen(false);
    setMin("");
    setSec("");
    setRounds("");
    setReps("");
    setCells(startCells());
    setTouched(new Set());
    setNotes("");
    setDate(localDay());
  }

  const best = bestEntry(entries, target.score);
  // Any workout logged for a day in a challenge month counts toward that challenge.
  const challenge = challengeFor(date || localDay());
  const recent = entries.slice(0, 3);

  if (userId === undefined) return <div className="min-h-[120px]" aria-hidden="true" />;

  if (userId === null) {
    const back = encodeURIComponent(next ?? (pathname || "/"));
    return (
      <section aria-labelledby="log-it" className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-[18px] text-ink">
        <h2 id="log-it" className="m-0 text-lg font-bold">{heading}</h2>
        <p className="m-0 text-[15px] text-ink-2">
          {scoreless ? "Create a free account to log this workout." : "Create a free account to log this workout and see your best next time."}
          {prefill ? " Your score stays filled in while you do." : ""}
        </p>
        <div className="flex gap-2">
          <Link href={`/signup?next=${back}`} className={primaryButton}>Sign up</Link>
          <Link href={`/login?next=${back}`} className={secondaryButton}>Log in</Link>
        </div>
      </section>
    );
  }

  return (
    <section ref={panel} aria-labelledby="log-it" className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-[18px] text-ink">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="log-it" className="m-0 text-lg font-bold">{heading}</h2>
        {best ? (
          <span className="text-sm text-ink-2">
            Your best <span className="font-mono font-bold text-ink">{best.score_display}</span>
          </span>
        ) : null}
      </div>

      {saved ? (
        <div className="flex flex-col gap-3">
          <p role="status" className="m-0 rounded-xl border border-line bg-surface-muted p-3.5 text-[15px]">
            Logged{savedDisplay ? <> <span className="font-mono font-bold">{savedDisplay}</span></> : null}{date === localDay() ? " for today" : ` for ${shortDate(date)}`}. Nice work.
            {challenge ? (
              <>
                {" "}It counts toward{" "}
                <Link href="/challenge" className="font-semibold text-accent-text">{challenge.title}</Link>.
              </>
            ) : null}
          </p>
          <div className="flex gap-2">
            <Link href="/history" className={primaryButton}>See your history</Link>
            <button type="button" onClick={again} className={secondaryButton}>Log another</button>
          </div>
        </div>
      ) : (
        <>
          {restored ? (
            <p role="status" className="m-0 text-[15px] text-ink-2">Your score from the workout is filled in. Check it and tap Save.</p>
          ) : null}
          {open ? (
            <div className="flex flex-col gap-3">
              {scoreless ? null : target.score === "time" ? (
                <fieldset className="m-0 flex flex-col gap-1.5 border-0 p-0">
                  <legend className={`${label} mb-1.5`}>Your time</legend>
                  <div className="flex items-center gap-2">
                    <input aria-label="Minutes" inputMode="numeric" placeholder="min" value={min} onChange={(e) => setMin(e.target.value.replace(/\D/g, ""))} className={small} />
                    <span className="font-mono text-lg font-bold" aria-hidden="true">:</span>
                    <input aria-label="Seconds" inputMode="numeric" placeholder="sec" maxLength={2} value={sec} onChange={(e) => setSec(e.target.value.replace(/\D/g, ""))} className={small} />
                  </div>
                </fieldset>
              ) : target.score === "rounds" ? (
                <div className="flex gap-2">
                  <label className="flex flex-1 flex-col gap-1.5">
                    <span className={label}>Rounds</span>
                    <input inputMode="numeric" value={rounds} onChange={(e) => setRounds(e.target.value.replace(/\D/g, ""))} className={small} />
                  </label>
                  <label className="flex flex-1 flex-col gap-1.5">
                    <span className={label}>Extra reps</span>
                    <input inputMode="numeric" value={reps} onChange={(e) => setReps(e.target.value.replace(/\D/g, ""))} className={small} />
                  </label>
                </div>
              ) : perMinute ? (
                <fieldset className="m-0 flex flex-col gap-4 border-0 p-0">
                  <legend className={`${label} mb-1`}>{stationSecs ? "Reps at each station" : tabata ? "Reps each round" : "Reps each minute"}</legend>
                  <p className="m-0 text-sm text-ink-2">
                    {stationSecs
                      ? `Each box is one round at that station (${stationSecs === 60 ? "1 minute" : `${stationSecs} seconds`}). Type the reps or calories you got. The total adds itself up.`
                      : tabata
                      ? lowestScoring
                        ? "Each box is one 20-second round. Type the reps you got in each. Each movement scores its lowest round, and those add up to your total."
                        : "Each box is one 20-second round. Type the reps you got in each. The total adds itself up."
                      : "Each box is one minute, filled in with the target (the low end of a range). Change any minute where you got fewer or more. The total adds itself up."}
                  </p>
                  <StoppedEarly grid={perMinute} stoppedAt={stoppedAt} onChange={setStoppedAt} />
                  {/* Two movements side by side on a laptop, TV or sideways tablet; one column below that. */}
                  <div className="grid gap-5 big:grid-cols-2 big:gap-x-8 big:gap-y-6">
                  {perMinute.map((m, i) => (
                    <div key={`${m.name}-${i}`} className="flex flex-col gap-2">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="font-bold">{m.name}</span>
                        <span className="shrink-0 font-mono text-sm text-ink-2">
                          {m.scoreBy === "lowest" ? `Lowest ${moveTotals[i]}` : moveTotals[i]}
                          {m.range ? ` · ${m.range[0]} to ${m.range[1]} a minute` : m.target != null ? ` of ${m.target * m.minutes.length}` : ""}
                        </span>
                      </div>
                      <div
                        className={`grid gap-2 ${stationSecs ? "" : tabata ? "grid-cols-4" : "grid-cols-5"}`}
                        style={stationSecs ? { gridTemplateColumns: `repeat(${Math.min(5, m.minutes.length)}, minmax(0, 1fr))` } : undefined}
                      >
                        {m.minutes.map((min, j) => {
                          const skipped = stoppedAt != null && min > stoppedAt;
                          return (
                          <label key={min} className={`flex flex-col items-center gap-1 ${skipped ? "opacity-40" : ""}`}>
                            <span className="text-[11px] text-ink-3">{m.unit === "round" ? "Round" : "Min"} {min}</span>
                            <input
                              inputMode="numeric"
                              aria-label={`${m.name}, ${m.unit === "round" ? "round" : "minute"} ${min}`}
                              value={live[i]?.[j] ?? ""}
                              disabled={skipped}
                              placeholder={skipped ? "–" : undefined}
                              onFocus={(e) => e.currentTarget.select()}
                              onChange={(e) => setCell(i, j, e.target.value)}
                              className="h-12 w-full rounded-xl border-[1.5px] border-chip-line bg-surface px-1 text-center font-mono text-lg text-ink"
                            />
                          </label>
                          );
                        })}
                      </div>
                      {rangeNote(i) ? (
                        <span className={`text-sm font-semibold ${rangeNote(i)!.startsWith("Scaled") ? "text-ink-2" : "text-accent-text"}`}>{rangeNote(i)}</span>
                      ) : null}
                    </div>
                  ))}
                  </div>
                  <div className="flex items-baseline justify-between rounded-xl bg-surface-muted px-3.5 py-2.5">
                    <span className="font-semibold">{lowestScoring ? "Total (lowest rounds)" : "Total reps"}</span>
                    <span className="font-mono text-xl font-bold">{gridTotal}</span>
                  </div>
                </fieldset>
              ) : (
                <label className="flex flex-col gap-1.5">
                  <span className={label}>Total reps</span>
                  <input inputMode="numeric" value={reps} onChange={(e) => setReps(e.target.value.replace(/\D/g, ""))} className={small} />
                </label>
              )}

              {scoreless ? null : <div role="radiogroup" aria-label={`${rxLabels(target.source)[0]} or ${rxLabels(target.source)[1].toLowerCase()}`} className="flex gap-2">
                {[true, false].map((v) => (
                  <button
                    key={String(v)}
                    type="button"
                    role="radio"
                    aria-checked={rx === v}
                    onClick={() => setRx(v)}
                    className={`h-11 flex-1 rounded-xl border-[1.5px] font-bold ${rx === v ? "border-accent bg-accent text-accent-ink" : "border-chip-line bg-surface text-ink"}`}
                  >
                    {rxLabels(target.source)[v ? 0 : 1]}
                  </button>
                ))}
              </div>}
              {!scoreless && target.source !== "library" ? (
                <p className="m-0 text-sm text-ink-2">Modified means you used a no-gear swap, changed a movement or cut reps.</p>
              ) : null}

              <label className="flex flex-col gap-1.5">
                <span className={label}>Note</span>
                <textarea rows={2} maxLength={1000} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Weights used, how it felt" className={`${field} h-auto py-2.5`} />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className={label}>Date</span>
                <input type="date" max={localDay()} value={date} onChange={(e) => setDate(e.target.value)} className={field} />
              </label>
            </div>
          ) : null}

          <FormError>{error}</FormError>
          <button type="button" onClick={save} disabled={busy} className={primaryButton}>
            {busy ? "Saving…" : open ? "Save" : "Mark as done"}
          </button>
          {open ? null : (
            <button type="button" onClick={() => setOpen(true)} className={secondaryButton}>
              {scoreless ? "Add a note" : "Add your score"}
            </button>
          )}
        </>
      )}

      {recent.length ? (
        <div className="flex flex-col">
          <h3 className="m-0 mb-1 text-sm font-semibold text-ink-2">Your last {recent.length === 1 ? "time" : `${recent.length} times`}</h3>
          <ul className="m-0 flex list-none flex-col p-0">
            {recent.map((e) => (
              <li key={e.id} className="flex items-baseline justify-between gap-3 border-t border-divider py-2.5 text-[15px]">
                <span className="text-ink-2">{shortDate(e.date)}</span>
                <span className="font-mono font-bold">{entrySummary(e)}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
