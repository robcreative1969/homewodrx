"use client";

import { useMemo, useSyncExternalStore } from "react";
import { createClient } from "@/lib/supabase/client";
import { showWeight, type WeightUnit } from "@/lib/weights";

// The weight unit saved on Your account, read in the browser so pages stay cached and the
// same for everyone. Everyone sees lb first; for someone on kg the loads swap after load.
// One read per page view, shared by every <Weight> on the page.

let unit: WeightUnit = "lb";
let started = false;
const listeners = new Set<() => void>();

function set(next: WeightUnit) {
  if (next === unit) return;
  unit = next;
  listeners.forEach((l) => l());
}

async function read(userId: string | undefined) {
  if (!userId) return set("lb");
  const { data } = await createClient().from("profiles").select("weight_unit").eq("id", userId).maybeSingle();
  set(data?.weight_unit === "kg" ? "kg" : "lb");
}

function start() {
  if (started) return;
  started = true;
  // Fires once with the current session, then on sign-in and sign-out. Supabase asks for
  // other calls to run outside this callback, hence the timeout.
  createClient().auth.onAuthStateChange((_event, session) => {
    setTimeout(() => void read(session?.user.id), 0);
  });
}

function subscribe(listener: () => void) {
  start();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** "lb" or "kg". Always "lb" on the server and until the account's choice is read. */
export function useWeightUnit(): WeightUnit {
  return useSyncExternalStore(subscribe, () => unit, () => "lb");
}

/** Call after saving units on Your account, so pages already open show the new unit. */
export function setWeightUnit(next: WeightUnit) {
  set(next);
}

/**
 * Text that may hold Rx loads ("95 lb / 65 lb", a scaling note). Shown as written, or with
 * the loads in kg for someone who chose kg. `hint` is the movement the text belongs to.
 */
export function Weight({ text, hint }: { text: string; hint?: string }) {
  const current = useWeightUnit();
  const shown = useMemo(() => showWeight(text, current, hint), [text, current, hint]);
  return <>{shown}</>;
}
