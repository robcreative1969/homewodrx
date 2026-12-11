import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { listMovements } from "@/lib/movements";
import { LOG_COLUMNS, type LogEntry } from "@/lib/log";
import { OwnWorkoutForm } from "./OwnWorkoutForm";

export const metadata: Metadata = { title: "Log your own workout", robots: { index: false } };

/**
 * Log a workout you made up yourself (Rob, Dec 11 2026): pick movements from the library
 * (or type one), then sets, reps and weight. ?id= edits one already logged; ?date= starts
 * a new one on that day (from a past day on the History calendar).
 */
export default async function LogWorkoutPage({ searchParams }: { searchParams: Promise<{ id?: string; date?: string }> }) {
  const { id, date } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(id ? `/log-workout?id=${id}` : "/log-workout")}`);

  let entry: LogEntry | null = null;
  if (id && /^[0-9a-f-]{36}$/i.test(id)) {
    // Results are private: this only finds the person's own row.
    const { data } = await supabase
      .from("results")
      .select(`${LOG_COLUMNS},exercises`)
      .eq("id", id)
      .eq("user_id", user.id)
      .eq("source", "custom")
      .maybeSingle();
    entry = (data as LogEntry | null) ?? null;
    if (!entry) redirect("/history");
  }

  const movements = (await listMovements()).map((m) => ({ slug: m.slug, name: m.name }));
  const startDate = date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : undefined;

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4 px-4 pt-5 pb-8">
      <div>
        <h1 className="m-0 text-[32px] font-extrabold tracking-tight">{entry ? "Edit your workout" : "Log your own workout"}</h1>
        <p className="m-0 text-ink-2">Pick your movements, then log your sets.</p>
      </div>
      <OwnWorkoutForm movements={movements} entry={entry} startDate={startDate} />
    </div>
  );
}
