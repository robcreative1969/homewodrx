"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { chip, field, FormError, FormNote, label, primaryButton, secondaryButton, segment } from "@/components/account/ui";
import {
  exercisesTitle,
  formatDuration,
  localDay,
  MAX_EXERCISES,
  MAX_SETS,
  parseDuration,
  type Exercise,
  type LogEntry,
} from "@/lib/log";
import { PREF_COLUMNS, prefsFromRow } from "@/lib/prefs";

type MovementPick = { slug: string; name: string };
/** A set as typed: text until it's saved. */
type SetRow = { reps: string; weight: string; time: string };
type Row = { key: number; slug: string | null; name: string; timed: boolean; sets: SetRow[] };
type Draft = { title: string; rows: Row[]; unit: "lb" | "kg"; time: string; notes: string };

/** A workout in progress is kept in this browser, so a locked phone or a closed tab mid-workout doesn't lose it. */
const DRAFT_KEY = "hwrx-own-workout-draft";
const EMPTY_SET: SetRow = { reps: "", weight: "", time: "" };

const small = "h-12 w-full min-w-0 rounded-xl border-[1.5px] border-chip-line bg-surface px-2 text-center font-mono text-lg text-ink";

let nextKey = 1;

function rowsFrom(list: Exercise[]): Row[] {
  return list.map((x) => ({
    key: nextKey++,
    slug: x.slug,
    name: x.name,
    timed: Boolean(x.timed),
    sets: x.sets.length
      ? x.sets.map((s) => ({
          reps: s.reps != null ? String(s.reps) : "",
          weight: s.weight != null ? String(s.weight) : "",
          time: s.seconds ? formatDuration(s.seconds) : "",
        }))
      : [{ ...EMPTY_SET }],
  }));
}

/** "45" is 45 seconds here (a plank), "1:30" is a minute and a half. */
function parseHold(text: string): number | null {
  const t = text.trim();
  if (/^\d+$/.test(t)) {
    const n = Number(t);
    return n > 0 && n < 86400 ? n : null;
  }
  return parseDuration(t);
}

/** Every word typed appears in the name; names that start with the search come first. */
function search(list: MovementPick[], q: string): MovementPick[] {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const hits = list.filter((m) => {
    const n = m.name.toLowerCase();
    return words.every((w) => n.includes(w));
  });
  const first = words[0];
  return hits.sort((a, b) => Number(!a.name.toLowerCase().startsWith(first)) - Number(!b.name.toLowerCase().startsWith(first))).slice(0, 8);
}

export function OwnWorkoutForm({ movements, entry, startDate }: { movements: MovementPick[]; entry: LogEntry | null; startDate?: string }) {
  const router = useRouter();
  const [title, setTitle] = useState(entry?.title ?? "");
  const [rows, setRows] = useState<Row[]>(() => rowsFrom(entry?.exercises ?? []));
  const [unit, setUnit] = useState<"lb" | "kg">(entry?.exercises?.[0]?.unit ?? "lb");
  const [time, setTime] = useState(entry?.duration_seconds ? formatDuration(entry.duration_seconds) : "");
  const [date, setDate] = useState(entry?.date ?? startDate ?? localDay());
  const [notes, setNotes] = useState(entry?.notes ?? "");
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [restored, setRestored] = useState(false);
  const unitPicked = useRef(Boolean(entry));
  const ready = useRef(false);
  const searchBox = useRef<HTMLInputElement>(null);

  // New workouts: pick up a draft left in this browser, else start on the profile's weight unit.
  useEffect(() => {
    if (!entry) {
      try {
        const d = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null") as Draft | null;
        if (d?.rows?.length) {
          // A saved draft is put back once, on load, from this browser's own storage.
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setTitle(d.title ?? "");
          setRows(d.rows.map((r) => ({ ...r, key: nextKey++ })));
          setUnit(d.unit === "kg" ? "kg" : "lb");
          setTime(d.time ?? "");
          setNotes(d.notes ?? "");
          setRestored(true);
          unitPicked.current = true;
        }
      } catch {}
    }
    ready.current = true;
    let cancelled = false;
    const supabase = createClient();
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!session || unitPicked.current) return;
      const { data, error: err } = await supabase.from("profiles").select(PREF_COLUMNS).eq("id", session.user.id).maybeSingle();
      if (!err && !cancelled && !unitPicked.current) setUnit(prefsFromRow(data).weightUnit);
    });
    return () => { cancelled = true; };
  }, [entry]);

  // Keep the draft as it changes (new workouts only).
  useEffect(() => {
    if (entry || !ready.current) return;
    try {
      if (rows.length) localStorage.setItem(DRAFT_KEY, JSON.stringify({ title, rows, unit, time, notes } satisfies Draft));
      else localStorage.removeItem(DRAFT_KEY);
    } catch {}
  }, [entry, title, rows, unit, time, notes]);

  const results = useMemo(() => search(movements, query), [movements, query]);
  const typed = query.trim().replace(/\s+/g, " ");
  const exact = results.some((m) => m.name.toLowerCase() === typed.toLowerCase());

  function add(m: { slug: string | null; name: string }) {
    if (rows.length >= MAX_EXERCISES) return setError(`That's the most one workout can hold (${MAX_EXERCISES} movements).`);
    setRows([...rows, { key: nextKey++, slug: m.slug, name: m.name.slice(0, 80), timed: false, sets: [{ ...EMPTY_SET }] }]);
    setQuery("");
    setError(null);
  }

  function update(key: number, change: (r: Row) => Row) {
    setRows((rs) => rs.map((r) => (r.key === key ? change(r) : r)));
  }

  function setField(key: number, i: number, f: keyof SetRow, v: string) {
    update(key, (r) => ({ ...r, sets: r.sets.map((s, j) => (j === i ? { ...s, [f]: v } : s)) }));
  }

  function move(key: number, by: -1 | 1) {
    setRows((rs) => {
      const i = rs.findIndex((r) => r.key === key);
      const j = i + by;
      if (i < 0 || j < 0 || j >= rs.length) return rs;
      const next = [...rs];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  }

  /** The movements as they're saved, or a problem to show. */
  function readExercises(): Exercise[] | string {
    const out: Exercise[] = [];
    for (const r of rows) {
      const sets = [];
      for (const [i, s] of r.sets.entries()) {
        if (!s.reps.trim() && !s.weight.trim() && !s.time.trim()) continue; // an empty row is skipped
        const where = `${r.name}, set ${i + 1}`;
        let reps: number | null = null;
        let seconds: number | null = null;
        if (r.timed) {
          if (s.time.trim()) {
            seconds = parseHold(s.time);
            if (!seconds) return `${where}: type the time as seconds (45) or minutes and seconds (1:30).`;
          }
        } else if (s.reps.trim()) {
          reps = Number(s.reps);
          if (!Number.isInteger(reps) || reps < 1 || reps > 1000) return `${where}: type reps as a whole number.`;
        }
        let weight: number | null = null;
        if (s.weight.trim()) {
          weight = Number(s.weight);
          if (!Number.isFinite(weight) || weight <= 0 || weight > 2000) return `${where}: type the weight as a number, like 35 or 22.5.`;
          weight = Math.round(weight * 10) / 10;
        }
        sets.push(r.timed ? { seconds, weight } : { reps, weight });
      }
      out.push({ slug: r.slug, name: r.name, unit, ...(r.timed ? { timed: true } : {}), sets });
    }
    return out;
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!rows.length) {
      searchBox.current?.focus();
      return setError("Add at least one movement.");
    }
    const exercises = readExercises();
    if (typeof exercises === "string") return setError(exercises);
    const seconds = time.trim() ? parseDuration(time) : null;
    if (time.trim() && !seconds) return setError("Type the total time as minutes (45) or minutes and seconds (27:40).");
    if (!date || date > localDay()) return setError("MovementPick today or an earlier day.");

    setBusy(true);
    setError(null);
    const supabase = createClient();
    const fields = {
      title: (title.trim() || exercisesTitle(exercises)).slice(0, 120),
      exercises,
      duration_seconds: seconds,
      notes: notes.trim() || null,
      date,
    };
    if (entry) {
      const { error: err } = await supabase.from("results").update(fields).eq("id", entry.id);
      setBusy(false);
      if (err) return setError("That didn't save. Check your connection and try again.");
      router.push("/history");
      router.refresh();
      return;
    }
    const { data: { session } } = await supabase.auth.getSession();
    const userId = session?.user.id;
    if (!userId) {
      setBusy(false);
      return setError("You've been logged out. Log in again, then save. Your workout is kept on this device.");
    }
    const { data: profile } = await supabase.from("profiles").select("username").eq("id", userId).maybeSingle();
    const { error: err } = await supabase.from("results").insert({
      user_id: userId,
      username: profile?.username ?? "",
      source: "custom",
      ...fields,
    });
    setBusy(false);
    if (err) return setError("That didn't save. Check your connection and try again. Your workout is kept on this device.");
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {}
    router.push("/history");
    router.refresh();
  }

  function startOver() {
    if (!window.confirm("Clear this workout and start over?")) return;
    setRows([]);
    setTitle("");
    setTime("");
    setNotes("");
    setRestored(false);
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-4">
      {restored ? <FormNote>Picked up where you left off.</FormNote> : null}

      <label className="flex flex-col gap-1.5">
        <span className={label}>Name</span>
        <input value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} placeholder="Optional, like Push day or Legs" className={field} />
      </label>

      <fieldset className="m-0 flex flex-col gap-1.5 border-0 p-0">
        <legend className={`${label} mb-1.5`}>Weights in</legend>
        <div className="grid w-40 grid-cols-2 gap-1 rounded-xl bg-surface-muted p-1">
          {(["lb", "kg"] as const).map((u) => (
            <label key={u} className={segment}>
              <input type="radio" name="unit" value={u} checked={unit === u} onChange={() => { unitPicked.current = true; setUnit(u); }} className="sr-only" />
              {u}
            </label>
          ))}
        </div>
      </fieldset>

      {rows.length ? (
        <ol className="m-0 flex list-none flex-col gap-3 p-0">
          {rows.map((r, ri) => (
            <li key={r.key} className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-[18px]">
              <div className="flex items-start justify-between gap-2">
                <h2 className="m-0 text-lg font-bold">{r.name}</h2>
                <span className="flex shrink-0">
                  <button type="button" onClick={() => move(r.key, -1)} disabled={ri === 0} aria-label={`Move ${r.name} up`} className="flex h-11 w-11 items-center justify-center rounded-xl text-ink-2 disabled:opacity-30">↑</button>
                  <button type="button" onClick={() => move(r.key, 1)} disabled={ri === rows.length - 1} aria-label={`Move ${r.name} down`} className="flex h-11 w-11 items-center justify-center rounded-xl text-ink-2 disabled:opacity-30">↓</button>
                  <button type="button" onClick={() => setRows(rows.filter((x) => x.key !== r.key))} aria-label={`Remove ${r.name}`} className="flex h-11 items-center rounded-xl px-2 text-sm font-semibold text-ink-2">Remove</button>
                </span>
              </div>

              <div className="grid grid-cols-[3rem_1fr_1fr_2.75rem] items-center gap-2">
                <span className="text-xs font-semibold text-ink-3">Set</span>
                <span className="text-xs font-semibold text-ink-3">{r.timed ? "Time" : "Reps"}</span>
                <span className="text-xs font-semibold text-ink-3">Weight ({unit})</span>
                <span />
                {r.sets.map((s, i) => (
                  <div key={i} className="contents">
                    <span className="font-mono text-ink-2">{i + 1}</span>
                    {r.timed ? (
                      <input value={s.time} onChange={(e) => setField(r.key, i, "time", e.target.value.replace(/[^\d:]/g, ""))} inputMode="numeric" placeholder="0:45" aria-label={`${r.name}, set ${i + 1}, time`} className={small} />
                    ) : (
                      <input value={s.reps} onChange={(e) => setField(r.key, i, "reps", e.target.value.replace(/\D/g, ""))} inputMode="numeric" placeholder="–" aria-label={`${r.name}, set ${i + 1}, reps`} className={small} />
                    )}
                    <input value={s.weight} onChange={(e) => setField(r.key, i, "weight", e.target.value.replace(/[^\d.]/g, ""))} inputMode="decimal" placeholder="–" aria-label={`${r.name}, set ${i + 1}, weight in ${unit}`} className={small} />
                    <button
                      type="button"
                      onClick={() => update(r.key, (x) => ({ ...x, sets: x.sets.length > 1 ? x.sets.filter((_, j) => j !== i) : [{ ...EMPTY_SET }] }))}
                      aria-label={`Remove set ${i + 1} of ${r.name}`}
                      className="flex h-11 w-11 items-center justify-center rounded-xl text-ink-3"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={r.sets.length >= MAX_SETS}
                  // A new set starts as a copy of the last one: most sets repeat.
                  onClick={() => update(r.key, (x) => ({ ...x, sets: [...x.sets, { ...(x.sets.at(-1) ?? EMPTY_SET) }] }))}
                  className="flex h-11 items-center rounded-xl border-[1.5px] border-chip-line bg-surface px-4 font-bold text-ink disabled:opacity-50"
                >
                  Add set
                </button>
                <label className={chip}>
                  <input type="checkbox" checked={r.timed} onChange={(e) => update(r.key, (x) => ({ ...x, timed: e.target.checked }))} className="sr-only" />
                  Time instead of reps
                </label>
              </div>
            </li>
          ))}
        </ol>
      ) : null}

      <div className="flex flex-col gap-1.5 rounded-2xl border border-line bg-surface p-[18px]">
        <label htmlFor="movement-search" className="text-lg font-bold">{rows.length ? "Add another movement" : "Add a movement"}</label>
        <input
          id="movement-search"
          ref={searchBox}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            // Enter picks the top match instead of saving the form.
            if (e.key !== "Enter") return;
            e.preventDefault();
            if (results[0]) add(results[0]);
            else if (typed) add({ slug: null, name: typed });
          }}
          placeholder="Search, like squat or bench"
          autoComplete="off"
          className={field}
        />
        {typed ? (
          <ul className="m-0 flex list-none flex-col p-0" aria-label="Matching movements">
            {results.map((m) => (
              <li key={m.slug}>
                <button type="button" onClick={() => add(m)} className="flex min-h-11 w-full items-center border-t border-divider py-2 text-left font-semibold text-ink">
                  {m.name}
                </button>
              </li>
            ))}
            {!exact ? (
              <li>
                <button type="button" onClick={() => add({ slug: null, name: typed })} className="flex min-h-11 w-full items-center border-t border-divider py-2 text-left font-semibold text-accent-text">
                  Add &ldquo;{typed.slice(0, 80)}&rdquo;
                </button>
              </li>
            ) : null}
          </ul>
        ) : null}
      </div>

      <label className="flex flex-col gap-1.5">
        <span className={label}>Total time</span>
        <input value={time} onChange={(e) => setTime(e.target.value)} placeholder="Optional, like 45 or 52:30" className={field} />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className={label}>Date</span>
        <input type="date" max={localDay()} value={date} onChange={(e) => setDate(e.target.value)} className={field} />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className={label}>Note</span>
        <textarea rows={2} maxLength={1000} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional" className={`${field} h-auto py-2.5`} />
      </label>

      <FormError>{error}</FormError>
      <button type="submit" disabled={busy} className={primaryButton}>{busy ? "Saving…" : entry ? "Save changes" : "Save workout"}</button>
      <Link href="/history" className={secondaryButton}>Cancel</Link>
      {!entry && rows.length ? (
        <button type="button" onClick={startOver} className="flex min-h-11 items-center self-center text-sm font-semibold text-ink-2">
          Clear and start over
        </button>
      ) : null}
    </form>
  );
}
