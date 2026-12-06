"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { field, FormError, label, primaryButton, secondaryButton } from "@/components/account/ui";
import { entryTitle, formatDuration, localDay, roundsDisplay, rxLabels, shortDate, type LogEntry } from "@/lib/log";

const small = "h-12 w-full rounded-xl border-[1.5px] border-chip-line bg-surface px-3 text-center font-mono text-lg text-ink";

/** How a logged workout was scored, read from what it saved. Unscored entries keep no score. */
function kindOf(e: LogEntry): "time" | "rounds" | "reps" | null {
  if (e.score_seconds != null) return "time";
  if (e.score_rounds != null) return "rounds";
  if (e.score_reps != null) return "reps";
  return null;
}

/**
 * Edit a logged workout (Rob, Dec 6): the score, Rx or as written, the date and the note.
 * The workout itself stays the same; to change which workout it was, delete it and log again.
 */
export function WorkoutEditForm({ entry, onDone, onCancel }: { entry: LogEntry; onDone: () => void; onCancel: () => void }) {
  const kind = kindOf(entry);
  const secs = entry.score_seconds ?? 0;
  const [min, setMin] = useState(kind === "time" ? String(Math.floor(secs / 60)) : "");
  const [sec, setSec] = useState(kind === "time" ? String(Math.round(secs) % 60).padStart(2, "0") : "");
  const [rounds, setRounds] = useState(entry.score_rounds != null ? String(entry.score_rounds) : "");
  const [reps, setReps] = useState(entry.score_reps != null ? String(entry.score_reps) : "");
  const [rx, setRx] = useState(entry.is_rx !== false);
  const [date, setDate] = useState(entry.date);
  const [notes, setNotes] = useState(entry.notes ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [yes, no] = rxLabels(entry.source);

  /** The new score columns, or a problem to show. */
  function readScore(): string | Record<string, unknown> {
    if (kind === "time") {
      const m = Number(min || 0);
      const s = Number(sec || 0);
      if (!Number.isInteger(m) || !Number.isInteger(s) || m < 0 || s < 0 || s > 59) return "Type minutes, and seconds from 0 to 59.";
      const total = m * 60 + s;
      if (total <= 0) return "Type a time, or delete this entry and log it again without one.";
      return { score_display: formatDuration(total), score_seconds: total };
    }
    if (kind === "rounds") {
      const r = Number(rounds || 0);
      const p = Number(reps || 0);
      if (!Number.isInteger(r) || !Number.isInteger(p) || r < 0 || p < 0) return "Type whole numbers for rounds and reps.";
      return { score_display: roundsDisplay(r, p), score_rounds: r, score_reps: p };
    }
    if (kind === "reps") {
      const p = Number(reps);
      if (!reps.trim() || !Number.isInteger(p) || p < 0) return "Type a whole number of reps.";
      return { score_display: `${p} reps`, score_reps: p };
    }
    return {};
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const score = readScore();
    if (typeof score === "string") return setError(score);
    if (notes.length > 1000) return setError("Keep the note under 1,000 characters.");
    if (!date || date > localDay()) return setError("Pick today or an earlier day.");
    setBusy(true);
    setError(null);
    const { error: err } = await createClient()
      .from("results")
      .update({ ...score, ...(kind ? { is_rx: rx } : {}), notes: notes.trim() || null, date })
      .eq("id", entry.id);
    setBusy(false);
    if (err) return setError("That didn't save. Check your connection and try again.");
    onDone();
  }

  return (
    <form onSubmit={save} aria-labelledby="edit-entry" className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-[18px]">
      <div className="flex flex-col gap-0.5">
        <h2 id="edit-entry" className="m-0 text-lg font-bold">Edit {entryTitle(entry)}</h2>
        <span className="text-sm text-ink-2">Logged for {shortDate(entry.date)}</span>
      </div>

      {kind === "time" ? (
        <fieldset className="m-0 flex flex-col gap-1.5 border-0 p-0">
          <legend className={`${label} mb-1.5`}>Time</legend>
          <div className="flex items-center gap-2">
            <input aria-label="Minutes" inputMode="numeric" value={min} onChange={(e) => setMin(e.target.value.replace(/\D/g, ""))} className={small} />
            <span className="font-mono text-lg font-bold" aria-hidden="true">:</span>
            <input aria-label="Seconds" inputMode="numeric" value={sec} onChange={(e) => setSec(e.target.value.replace(/\D/g, "").slice(0, 2))} className={small} />
          </div>
        </fieldset>
      ) : null}

      {kind === "rounds" ? (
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
      ) : null}

      {kind === "reps" ? (
        <label className="flex flex-col gap-1.5">
          <span className={label}>Total reps</span>
          <input inputMode="numeric" value={reps} onChange={(e) => setReps(e.target.value.replace(/\D/g, ""))} className={small} />
        </label>
      ) : null}

      {kind ? (
        <fieldset className="m-0 border-0 p-0">
          <legend className="sr-only">How you did it</legend>
          <div className="flex gap-2">
            {[
              { v: true, l: yes },
              { v: false, l: no },
            ].map((o) => (
              <label key={o.l} className={`flex h-11 flex-1 cursor-pointer items-center justify-center rounded-xl border-[1.5px] font-bold has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ink ${rx === o.v ? "border-accent bg-accent text-accent-ink" : "border-chip-line bg-surface text-ink"}`}>
                <input type="radio" name="rx" checked={rx === o.v} onChange={() => setRx(o.v)} className="sr-only" />
                {o.l}
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}

      <label className="flex flex-col gap-1.5">
        <span className={label}>Date</span>
        <input type="date" max={localDay()} value={date} onChange={(e) => setDate(e.target.value)} className={field} />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className={label}>Note</span>
        <textarea rows={3} maxLength={1000} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional" className={`${field} h-auto py-2.5`} />
      </label>

      <FormError>{error}</FormError>
      <button type="submit" disabled={busy} className={primaryButton}>{busy ? "Saving…" : "Save changes"}</button>
      <button type="button" onClick={onCancel} className={secondaryButton}>Cancel</button>
    </form>
  );
}
