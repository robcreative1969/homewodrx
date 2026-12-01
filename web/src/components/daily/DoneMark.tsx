"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

// One lookup per page, shared by every mark: the Daily 20 dates this member has logged.
let loading: Promise<Set<string>> | null = null;
function doneDates(): Promise<Set<string>> {
  loading ??= (async () => {
    const supabase = createClient();
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return new Set<string>();
    const { data } = await supabase.from("results").select("daily20_date").eq("user_id", session.user.id).eq("source", "daily20").not("daily20_date", "is", null).limit(5000);
    return new Set(((data ?? []) as { daily20_date: string }[]).map((r) => r.daily20_date));
  })();
  return loading;
}

/** A check beside a past day a signed-in member has logged. Nothing for anyone else. */
export function DoneMark({ date }: { date: string }) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    let live = true;
    doneDates().then((s) => live && setDone(s.has(date))).catch(() => {});
    return () => {
      live = false;
    };
  }, [date]);
  return done ? <span className="rounded-full bg-ink px-2 py-0.5 text-[11px] font-bold text-ground">✓ Done</span> : null;
}
