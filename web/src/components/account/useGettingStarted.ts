"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createClient } from "@/lib/supabase/client";
import { readHidden, startItems, subscribeHidden } from "@/lib/gettingStarted";

/**
 * For the account menus: "2 of 4" while the getting-started list is unfinished and not
 * hidden, else null. Reads the member's own rows in the browser.
 */
export function useGettingStarted(signedIn: boolean | null): { done: number; total: number } | null {
  const hidden = useSyncExternalStore(subscribeHidden, readHidden, () => true);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  useEffect(() => {
    if (!signedIn || hidden) return;
    const supabase = createClient();
    let live = true;
    supabase.auth.getSession().then(async ({ data }) => {
      const id = data.session?.user.id;
      if (!id) return;
      const [{ data: logged }, { count: savedBuilds }, { data: prof }] = await Promise.all([
        supabase.from("results").select("source").eq("user_id", id).limit(200),
        supabase.from("saved_workouts").select("id", { count: "exact", head: true }).eq("user_id", id).eq("kind", "builder"),
        supabase.from("profiles").select("equipment").eq("id", id).maybeSingle(),
      ]);
      const items = startItems({
        sources: new Set((logged ?? []).map((r) => r.source as string)),
        gearSet: Array.isArray(prof?.equipment),
        savedBuilds: savedBuilds ?? 0,
      });
      if (live) setProgress({ done: items.filter((i) => i.done).length, total: items.length });
    });
    return () => { live = false; };
  }, [signedIn, hidden]);
  if (!signedIn || hidden || !progress || progress.done === progress.total) return null;
  return progress;
}
