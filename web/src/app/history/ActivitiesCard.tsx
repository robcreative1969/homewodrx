"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/Card";
import { field, FormError, label, primaryButton, secondaryButton } from "@/components/account/ui";
import type { LogEntry } from "@/lib/log";
import {
  ACTIVITY_COLORS,
  MAX_MINE,
  activityKey,
  colorVar,
  entryActivityKey,
  keyLabel,
  type ActivityColor,
  type ActivityPrefs,
} from "@/lib/activityColors";

type Kind = { key: string; name: string; count: number; custom: boolean; mine: boolean; spellings: string[] };

/**
 * Your activities, each with its color and an Edit button (Rob, Dec 21: "I need a way to edit
 * the name of the activities even after they've been established"). Renaming one of your own
 * renames every entry logged under it, so two spellings of the same class can be merged into
 * one. Built-in ones (Hike, Run) keep their name; only their color changes.
 */
export function ActivitiesCard({ entries, prefs, colors }: { entries: LogEntry[]; prefs: ActivityPrefs; colors: Map<string, ActivityColor> }) {
  const [editing, setEditing] = useState<Kind | null>(null);

  const kinds = useMemo(() => {
    const map = new Map<string, Kind>();
    for (const e of entries) {
      if (e.source !== "activity") continue;
      const key = entryActivityKey(e);
      const k = map.get(key) ?? { key, name: keyLabel(key, entries), count: 0, custom: e.activity_type === "other", mine: false, spellings: [] };
      k.count++;
      if (e.activity_type === "other" && e.activity_name && !k.spellings.includes(e.activity_name)) k.spellings.push(e.activity_name);
      map.set(key, k);
    }
    for (const n of prefs.mine) {
      const key = activityKey("other", n);
      const k = map.get(key) ?? { key, name: n, count: 0, custom: true, mine: true, spellings: [] };
      k.mine = true;
      k.name = n; // your list's spelling wins
      map.set(key, k);
    }
    return [...map.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [entries, prefs.mine]);

  if (!kinds.length) return null;

  return (
    <Card title="Your activities" labelledBy="your-activities">
      <ul className="m-0 flex list-none flex-col p-0">
        {kinds.map((k) => (
          <li key={k.key} className="flex items-center justify-between gap-3 border-t border-divider py-2 first:border-t-0">
            <span className="flex min-w-0 items-center gap-2">
              <span aria-hidden="true" className="h-3 w-3 shrink-0 rounded-full" style={{ background: colorVar(colors.get(k.key) ?? "blue") }} />
              <span className="font-semibold break-words">{k.name}</span>
              <span className="shrink-0 font-mono text-sm text-ink-2">{k.count ? `${k.count} logged` : "none yet"}</span>
            </span>
            <button type="button" onClick={() => setEditing(k)} className="flex h-11 shrink-0 items-center rounded-xl px-2 text-sm font-semibold text-ink-2" aria-label={`Edit ${k.name}`}>
              Edit
            </button>
          </li>
        ))}
      </ul>
      {editing ? (
        <EditDialog key={editing.key} kind={editing} kinds={kinds} prefs={prefs} color={colors.get(editing.key) ?? "blue"} onClose={() => setEditing(null)} />
      ) : null}
    </Card>
  );
}

function EditDialog({ kind, kinds, prefs, color: startColor, onClose }: { kind: Kind; kinds: Kind[]; prefs: ActivityPrefs; color: ActivityColor; onClose: () => void }) {
  const router = useRouter();
  const ref = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState(kind.name);
  const [color, setColor] = useState<ActivityColor>(startColor);
  const [keep, setKeep] = useState(kind.mine);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    return () => d?.close();
  }, []);

  const trimmed = name.trim();
  const newKey = kind.custom ? activityKey("other", trimmed) : kind.key;
  // Renaming onto another of your activities merges the two.
  const mergeInto = kind.custom && newKey !== kind.key ? kinds.find((k) => k.key === newKey) : undefined;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (kind.custom && !trimmed) return setError("Give it a name.");
    if (kind.custom && keep && !kind.mine && prefs.mine.length >= MAX_MINE) return setError(`Your list holds ${MAX_MINE} activities. Take one off first.`);
    setBusy(true);
    setError(null);
    const supabase = createClient();
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      setBusy(false);
      return setError("You've been logged out. Log in again, then try again.");
    }
    const userId = session.user.id;

    // 1. Rename every entry logged under this activity (each spelling it was logged with).
    const renamed = kind.custom && (trimmed !== kind.name || kind.spellings.some((s) => s !== trimmed));
    if (renamed && kind.spellings.length) {
      const { error: err } = await supabase
        .from("results")
        .update({ activity_name: trimmed.slice(0, 60), title: trimmed.slice(0, 60) })
        .eq("user_id", userId)
        .eq("source", "activity")
        .eq("activity_type", "other")
        .in("activity_name", kind.spellings);
      if (err) {
        setBusy(false);
        return setError("That didn't save. Check your connection and try again.");
      }
    }

    // 2. The color moves with the name; your list gets the new spelling.
    const colors: Record<string, ActivityColor> = { ...prefs.colors };
    delete colors[kind.key];
    colors[newKey] = color;
    let mine = prefs.mine.filter((m) => activityKey("other", m) !== kind.key && activityKey("other", m) !== newKey);
    if (kind.custom && (keep || mergeInto?.mine)) mine = [...mine, trimmed.slice(0, 60)];
    const { error: err } = await supabase.from("profiles").update({ activity_colors: colors, my_activities: mine.slice(0, MAX_MINE) }).eq("id", userId);
    setBusy(false);
    if (err) return setError(renamed ? "The name changed, but the color didn't save. Try again." : "That didn't save. Check your connection and try again.");
    ref.current?.close();
    router.refresh();
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby="edit-activity-kind"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(32rem,calc(100%-2rem))] overflow-y-auto rounded-2xl bg-transparent p-0 text-ink backdrop:bg-black/60"
    >
      <form onSubmit={save} className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-[18px]">
        <h2 id="edit-activity-kind" className="m-0 text-lg font-bold">Edit {kind.name}</h2>

        {kind.custom ? (
          <label className="flex flex-col gap-1.5">
            <span className={label}>Name</span>
            <input value={name} maxLength={60} onChange={(e) => setName(e.target.value)} className={field} />
            {kind.count && trimmed && trimmed !== kind.name ? (
              <span className="text-sm text-ink-2">
                {mergeInto
                  ? `Joins it with ${mergeInto.name}: all ${kind.count + mergeInto.count} logged become ${trimmed}.`
                  : `All ${kind.count} logged ${kind.count === 1 ? "entry is" : "entries are"} renamed too.`}
              </span>
            ) : null}
          </label>
        ) : (
          <p className="m-0 text-[15px] text-ink-2">Built-in activities keep their name. You can change the color.</p>
        )}

        <fieldset className="m-0 border-0 p-0">
          <legend className={`${label} mb-1.5`}>Color on your chart</legend>
          <div className="flex flex-wrap gap-2">
            {ACTIVITY_COLORS.map((c) => (
              <label key={c.id} className="relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-full has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ink">
                <input type="radio" name="kind-color" value={c.id} checked={color === c.id} onChange={() => setColor(c.id)} className="sr-only" />
                <span className="sr-only">{c.label}</span>
                <span aria-hidden="true" className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold text-white ${color === c.id ? "ring-2 ring-ink ring-offset-2 ring-offset-surface" : ""}`} style={{ background: colorVar(c.id) }}>
                  {color === c.id ? "✓" : ""}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {kind.custom ? (
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px]">
            <input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} className="h-5 w-5 accent-[var(--accent)]" />
            Keep it in my activities, as a one-tap button
          </label>
        ) : null}

        <FormError>{error}</FormError>
        <button type="submit" disabled={busy} className={primaryButton}>{busy ? "Saving…" : "Save"}</button>
        <button type="button" onClick={() => ref.current?.close()} className={secondaryButton}>Cancel</button>
      </form>
    </dialog>
  );
}
