"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { field, FormError, label, primaryButton, secondaryButton } from "@/components/account/ui";
import { ACTIVITY_TYPES, activityLabel, formatDuration, localDay, parseDuration, type LogEntry } from "@/lib/log";
import { PREF_COLUMNS, prefsFromRow } from "@/lib/prefs";
import { ACTIVITY_COLORS, MAX_MINE, activityKey, colorVar, firstFree, type ActivityColor, type ActivityPrefs } from "@/lib/activityColors";

/**
 * Log something that isn't a workout on the site: a run, a walk, a ride, a game of pickleball.
 * With `entry`, the same form edits an activity already logged (Rob, Dec 6: fix a typo).
 * Each kind of activity has a color you can change here, and a new "Other" can be saved to
 * your own list so it's one tap next time (Rob, Dec 20).
 */
export function ActivityForm({ entry, date: startDate, prefs, colors, onDone, onCancel }: { entry?: LogEntry; date?: string; prefs: ActivityPrefs; colors: Map<string, ActivityColor>; onDone: () => void; onCancel: () => void }) {
  // Nothing is picked until you choose (Rob, Dec 5: Run being preselected was easy to save by mistake).
  const [type, setType] = useState<string | null>(entry?.activity_type ?? null);
  const [name, setName] = useState(entry?.activity_name ?? "");
  const [distance, setDistance] = useState(entry?.distance_value != null ? String(Number(entry.distance_value)) : "");
  const [unit, setUnit] = useState<"mi" | "km">(entry?.distance_unit === "km" ? "km" : "mi");
  const [time, setTime] = useState(entry?.duration_seconds ? formatDuration(entry.duration_seconds) : "");
  const [date, setDate] = useState(entry?.date ?? startDate ?? localDay());
  const [notes, setNotes] = useState(entry?.notes ?? "");
  // Picked color; null = keep the one this activity already has.
  const [color, setColor] = useState<ActivityColor | null>(null);
  const [keep, setKeep] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // An entry being edited keeps its own unit.
  const unitPicked = useRef(Boolean(entry));

  const trimmed = name.trim();
  const key = type ? activityKey(type, trimmed) : null;
  const isMine = type === "other" && prefs.mine.some((m) => m.toLowerCase() === trimmed.toLowerCase());
  const currentColor: ActivityColor | null = key && (type !== "other" || trimmed) ? colors.get(key) ?? firstFree(colors) : null;
  const shownColor = color ?? currentColor;

  // Start on the distance unit saved on the Me page (mi until someone picks km).
  useEffect(() => {
    let cancelled = false;
    const supabase = createClient();
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) return;
      const { data, error: err } = await supabase.from("profiles").select(PREF_COLUMNS).eq("id", session.user.id).maybeSingle();
      if (!err && !cancelled && !unitPicked.current) setUnit(prefsFromRow(data).distanceUnit);
    });
    return () => { cancelled = true; };
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!type) return setError("Pick what you did first.");
    if (type === "other" && !name.trim()) return setError("Say what you did, like Pickleball or Yoga.");
    let dist: number | null = null;
    if (distance.trim()) {
      dist = Number(distance);
      if (!Number.isFinite(dist) || dist <= 0 || dist >= 100000) return setError("Type the distance as a number, like 3 or 5.2.");
      dist = Math.round(dist * 100) / 100;
    }
    const seconds = time.trim() ? parseDuration(time) : null;
    if (time.trim() && !seconds) return setError("Type the time as minutes (45) or minutes and seconds (27:40).");
    if (!date || date > localDay()) return setError("Pick today or an earlier day.");

    setBusy(true);
    setError(null);
    const supabase = createClient();
    const fields = {
      title: activityLabel(type, name.trim()),
      activity_type: type,
      activity_name: type === "other" ? name.trim().slice(0, 60) : null,
      distance_value: dist,
      distance_unit: dist ? unit : null,
      duration_seconds: seconds,
      notes: notes.trim() || null,
      date,
    };
    if (entry) {
      const { error: err } = await supabase.from("results").update(fields).eq("id", entry.id);
      setBusy(false);
      if (err) return setError("That didn't save. Check your connection and try again.");
      await savePrefs();
      return onDone();
    }
    const { data: { session } } = await supabase.auth.getSession();
    const userId = session?.user.id;
    if (!userId) {
      setBusy(false);
      return setError("You've been logged out. Log in again, then try again.");
    }
    const { data: profile } = await supabase.from("profiles").select("username").eq("id", userId).maybeSingle();
    const { error: err } = await supabase.from("results").insert({
      user_id: userId,
      username: profile?.username ?? "",
      source: "activity",
      ...fields,
    });
    setBusy(false);
    if (err) return setError("That didn't save. Check your connection and try again.");
    await savePrefs();
    onDone();
  }

  /**
   * The color (and a new activity for your list) go on your profile. The activity is already
   * saved, so if this fails it only means the color isn't remembered; nothing to tell anyone.
   */
  async function savePrefs() {
    if (!key || !shownColor) return;
    const addMine = type === "other" && trimmed && keep && !isMine && prefs.mine.length < MAX_MINE;
    // Save a color once it's picked, or the first time an activity gets one, so it never shifts.
    if (prefs.colors[key] === shownColor && !addMine) return;
    const update: Record<string, unknown> = { activity_colors: { ...prefs.colors, [key]: shownColor } };
    if (addMine) update.my_activities = [...prefs.mine, trimmed.slice(0, 60)];
    const supabase = createClient();
    const { data: { session } } = await supabase.auth.getSession();
    if (session) await supabase.from("profiles").update(update).eq("id", session.user.id);
  }

  return (
    <form onSubmit={save} aria-labelledby="log-activity" className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-[18px]">
      <h2 id="log-activity" className="m-0 text-lg font-bold">{entry ? "Edit activity" : "Log an activity"}</h2>

      <fieldset className="m-0 border-0 p-0">
        <legend className={`${label} mb-1.5`}>What you did</legend>
        <div className="flex flex-wrap gap-2">
          {[
            ...ACTIVITY_TYPES.filter((a) => a.value !== "other").map((a) => ({ id: a.value, label: a.label, type: a.value as string, name: "" })),
            // Your own activities, one tap each, before Other.
            ...prefs.mine.map((m) => ({ id: `mine:${m}`, label: m, type: "other", name: m })),
            { id: "other", label: "Other", type: "other", name: "" },
          ].map((a) => {
            const on = a.type === "other" ? type === "other" && (a.name ? isMine && trimmed.toLowerCase() === a.name.toLowerCase() : !isMine) : type === a.type;
            const dot = a.id === "other" ? null : colors.get(activityKey(a.type, a.name));
            return (
              <label key={a.id} className={`flex h-11 cursor-pointer items-center gap-2 rounded-xl border-[1.5px] px-4 font-bold has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ink ${on ? "border-accent bg-accent text-accent-ink" : "border-chip-line bg-surface text-ink"}`}>
                <input type="radio" name="activity" value={a.id} checked={on} onChange={() => {
                  setType(a.type);
                  setName(a.type === "other" ? a.name : "");
                  setColor(null);
                  setError(null);
                }} className="sr-only" />
                {dot ? <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-white/70" style={{ background: colorVar(dot) }} /> : null}
                {a.label}
              </label>
            );
          })}
        </div>
      </fieldset>

      {type === "other" && !isMine ? (
        <>
          <label className="flex flex-col gap-1.5">
            <span className={label}>Name</span>
            <input value={name} maxLength={60} onChange={(e) => { setName(e.target.value); setColor(null); }} placeholder="Pickleball, yoga, Peloton strength" className={field} />
          </label>
          {trimmed && prefs.mine.length < MAX_MINE ? (
            <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px]">
              <input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} className="h-5 w-5 accent-[var(--accent)]" />
              Add it to my activities, so it&apos;s one tap next time
            </label>
          ) : null}
        </>
      ) : null}

      {shownColor ? (
        <fieldset className="m-0 border-0 p-0">
          <legend className={`${label} mb-1.5`}>Color on your chart</legend>
          <div className="flex flex-wrap gap-2">
            {ACTIVITY_COLORS.map((c) => (
              <label key={c.id} className="relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-full has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ink">
                <input type="radio" name="color" value={c.id} checked={shownColor === c.id} onChange={() => setColor(c.id)} className="sr-only" />
                <span className="sr-only">{c.label}</span>
                <span aria-hidden="true" className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold text-white ${shownColor === c.id ? "ring-2 ring-ink ring-offset-2 ring-offset-surface" : ""}`} style={{ background: colorVar(c.id) }}>
                  {shownColor === c.id ? "✓" : ""}
                </span>
              </label>
            ))}
          </div>
          <p className="m-0 mt-1 text-sm text-ink-2">Every {type === "other" ? trimmed || "activity" : activityLabel(type)} uses this color.</p>
        </fieldset>
      ) : null}

      <div className="flex gap-2">
        <label className="flex flex-1 flex-col gap-1.5">
          <span className={label}>Distance</span>
          <input inputMode="decimal" value={distance} onChange={(e) => setDistance(e.target.value.replace(/[^\d.]/g, ""))} placeholder="Optional" className={field} />
        </label>
        <fieldset className="m-0 flex flex-col gap-1.5 border-0 p-0">
          <legend className={`${label} mb-1.5`}>Unit</legend>
          <div className="flex gap-1.5">
            {(["mi", "km"] as const).map((u) => (
              <label key={u} className={`flex h-12 w-14 cursor-pointer items-center justify-center rounded-xl border-[1.5px] font-bold has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ink ${unit === u ? "border-accent bg-accent text-accent-ink" : "border-chip-line bg-surface text-ink"}`}>
                <input type="radio" name="unit" value={u} checked={unit === u} onChange={() => { unitPicked.current = true; setUnit(u); }} className="sr-only" />
                {u}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className={label}>Time</span>
        <input value={time} onChange={(e) => setTime(e.target.value)} placeholder="Optional, like 45 or 27:40" className={field} />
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
      <button type="submit" disabled={busy} className={primaryButton}>{busy ? "Saving…" : entry ? "Save changes" : "Save activity"}</button>
      <button type="button" onClick={onCancel} className={secondaryButton}>Cancel</button>
    </form>
  );
}
