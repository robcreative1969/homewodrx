"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

const KEY = "hw-last-seen";
const EVERY_MS = 60 * 60 * 1000;

/**
 * Notes when a signed-in member uses the site, for "Last seen" in the admin. At most once an
 * hour per browser, so it adds almost no database writes. Renders nothing.
 */
export function LastSeen() {
  useEffect(() => {
    let last = 0;
    try {
      last = Number(localStorage.getItem(KEY)) || 0;
    } catch {}
    if (Date.now() - last < EVERY_MS) return;
    const supabase = createClient();
    supabase.auth.getSession().then(async ({ data }) => {
      const uid = data.session?.user.id;
      if (!uid) return;
      const { error } = await supabase.from("profiles").update({ last_seen: new Date().toISOString() }).eq("id", uid);
      if (!error) {
        try {
          localStorage.setItem(KEY, String(Date.now()));
        } catch {}
      }
    });
  }, []);
  return null;
}
