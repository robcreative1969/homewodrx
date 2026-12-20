import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { LOG_COLUMNS, repGrid, scoreKindFor, type LogEntry, type ScoreKind } from "@/lib/log";
import { getDaily20 } from "@/lib/daily";
import { getWorkout } from "@/lib/workouts";
import { libraryMode } from "@/lib/session";
import { activityPrefsFromRow } from "@/lib/activityColors";
import { HistoryView } from "./HistoryView";

export const metadata: Metadata = { title: "History", robots: { index: false } };

export default async function HistoryPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/history");
  // Results are private: the database only returns this person's own rows.
  const read = (columns: string) =>
    supabase
      .from("results")
      .select(columns)
      .eq("user_id", user.id)
      .order("date", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(2000);
  // builder_query arrives with the step 3 migration; until it runs, read without it.
  // exercises (your own workouts) arrives with the Dec 11 migration; until then, read without it.
  let { data, error } = await read(`${LOG_COLUMNS},builder_query,exercises`);
  if (error) ({ data, error } = await read(`${LOG_COLUMNS},builder_query`));
  if (error) ({ data, error } = await read(LOG_COLUMNS));
  const entries = (data as LogEntry[] | null) ?? [];
  await Promise.all([addScoreKinds(entries), addGrids(entries)]);
  // Activity colors arrive with the Dec 20 migration; until it runs, every activity gets the
  // next free color and nothing is saved.
  const { data: prefRow } = await supabase.from("profiles").select("activity_colors,my_activities").eq("id", user.id).maybeSingle();
  const activityPrefs = activityPrefsFromRow(prefRow);

  return (
    <div className="mx-auto flex w-full max-w-xl md:max-w-3xl lg:max-w-5xl flex-col gap-4 px-4 pt-5 pb-8">
      <div>
        <h1 className="m-0 text-[32px] font-extrabold tracking-tight">History</h1>
        <p className="m-0 text-ink-2">Every workout and activity you&apos;ve logged.</p>
      </div>
      <HistoryView entries={entries} activityPrefs={activityPrefs} />
    </div>
  );
}

/**
 * A workout marked done with no score can get one later (Rob, Dec 6: he logged in after the
 * timer and his time was gone). Look up how each such workout is scored, so Edit shows the
 * same fields the log did.
 */
async function addScoreKinds(entries: LogEntry[]) {
  const unscored = entries.filter((e) => e.source !== "activity" && e.source !== "custom" && e.score_seconds == null && e.score_rounds == null && e.score_reps == null);
  await Promise.all(
    unscored.map(async (e) => {
      e.score_kind = await scoreKindOf(e).catch(() => null);
    }),
  );
}

async function scoreKindOf(e: LogEntry): Promise<ScoreKind | null> {
  if (e.source === "daily20" && e.daily20_date) {
    const w = await getDaily20(e.daily20_date);
    return w ? scoreKindFor(w.format) : null;
  }
  if (e.source === "library" && e.benchmark_slug) {
    const w = await getWorkout(e.benchmark_slug);
    if (!w) return null;
    return scoreKindFor(libraryMode(w.format, w.scheme, (w.movements ?? []).map((m) => ({ name: m.name, reps: m.reps }))));
  }
  return null;
}

/**
 * A Daily 20 scored minute by minute (EMOM, Tabata, stations) gets its boxes, so Edit can fill
 * in or fix each minute's reps later (Rob, Dec 21: the Dec 16 dips EMOM was logged with none).
 */
async function addGrids(entries: LogEntry[]) {
  await Promise.all(
    entries
      .filter((e) => e.source === "daily20" && e.daily20_date)
      .map(async (e) => {
        const wod = await getDaily20(e.daily20_date!).catch(() => null);
        if (!wod || scoreKindFor(wod.format) !== "reps") return;
        e.grid = repGrid(wod.format, wod.rows.map((r) => ({ name: r.movement, reps: r.reps, minute: r.minute })), 20, wod.scoring, { rounds: wod.rounds, seconds: wod.stationSeconds });
      }),
  );
}
