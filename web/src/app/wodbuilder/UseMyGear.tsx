"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { PREF_COLUMNS, prefsFromRow } from "@/lib/prefs";

/**
 * Signed in with saved gear, the empty builder form starts with that gear ticked.
 * Changing the ticks only affects this workout. Reads the session in the browser,
 * so the builder page stays cached and the same for everyone.
 */
export function UseMyGear({ formId }: { formId: string }) {
  const [using, setUsing] = useState(false);

  useEffect(() => {
    const boxes = () =>
      Array.from(document.querySelectorAll<HTMLInputElement>(`#${formId} input[name="eq"]`));
    let touched = false;
    let cancelled = false;
    const onChange = (e: Event) => {
      if ((e.target as HTMLInputElement | null)?.name !== "eq") return;
      touched = true;
      setUsing(false);
    };
    const form = document.getElementById(formId);
    form?.addEventListener("change", onChange);

    (async () => {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      if (!session || cancelled) return;
      const { data, error } = await supabase.from("profiles").select(PREF_COLUMNS).eq("id", session.user.id).maybeSingle();
      if (error || cancelled || touched) return;
      const gear = prefsFromRow(data).equipment;
      if (!gear?.length) return;
      const mine = new Set(gear);
      for (const b of boxes()) b.checked = mine.has(b.value);
      setUsing(true);
    })();

    return () => {
      cancelled = true;
      form?.removeEventListener("change", onChange);
    };
  }, [formId]);

  if (!using) return null;
  return (
    <p className="m-0 text-[13px] text-ink-2">
      Using your gear ·{" "}
      <Link href="/me#gear" className="font-semibold text-ink">Change</Link>
    </p>
  );
}
