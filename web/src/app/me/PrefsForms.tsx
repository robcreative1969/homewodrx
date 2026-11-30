"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { EQUIPMENT } from "@/lib/builderOptions";
import { cleanEquipment, type DistanceUnit, type WeightUnit } from "@/lib/prefs";
import { chip, FormError, label, secondaryButton, segment } from "@/components/account/ui";
import { setWeightUnit } from "@/components/weights/Weight";
import { EmailChoices, prefsFromForm, type EmailPrefs } from "@/components/account/EmailChoices";

function useSave() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  async function save(userId: string, changes: Record<string, unknown>) {
    setBusy(true);
    setSaved(false);
    setError(null);
    const { error: err } = await createClient().from("profiles").update(changes).eq("id", userId);
    setBusy(false);
    if (err) return setError("That didn't save. Try again.");
    if (changes.weight_unit === "kg" || changes.weight_unit === "lb") setWeightUnit(changes.weight_unit);
    setSaved(true);
    router.refresh();
  }

  return { error, saved, busy, save, clear: () => setSaved(false) };
}

function Saved({ show }: { show: boolean }) {
  return show ? <p role="status" className="m-0 text-sm font-semibold text-ink">Saved.</p> : null;
}

export function GearForm({ userId, current }: { userId: string; current: string[] }) {
  const { error, saved, busy, save, clear } = useSave();
  const have = new Set(current);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const picked = new FormData(e.currentTarget).getAll("eq").map(String);
    save(userId, { equipment: cleanEquipment(picked) });
  }

  return (
    <form onSubmit={onSubmit} onChange={clear} className="flex flex-col gap-3">
      <fieldset className="m-0 border-0 p-0">
        <legend className="sr-only">Equipment you have</legend>
        <div className="flex flex-wrap gap-2">
          {EQUIPMENT.map((eq) => (
            <label key={eq.code} className={chip}>
              <input type="checkbox" name="eq" value={eq.code} defaultChecked={have.has(eq.code)} className="sr-only" />
              {eq.label}
            </label>
          ))}
        </div>
      </fieldset>
      <FormError>{error}</FormError>
      <Saved show={saved} />
      <button type="submit" disabled={busy} className={secondaryButton}>{busy ? "Saving…" : "Save gear"}</button>
    </form>
  );
}

export function UnitsForm({ userId, weight, distance }: { userId: string; weight: WeightUnit; distance: DistanceUnit }) {
  const { error, saved, busy, save, clear } = useSave();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    save(userId, {
      weight_unit: f.get("weight") === "kg" ? "kg" : "lb",
      distance_unit: f.get("distance") === "km" ? "km" : "mi",
    });
  }

  const choice = (name: string, options: readonly string[], value: string, legend: string) => (
    <fieldset className="m-0 flex flex-col gap-1.5 border-0 p-0">
      <legend className={`${label} mb-1.5`}>{legend}</legend>
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-surface-muted p-1">
        {options.map((o) => (
          <label key={o} className={segment}>
            <input type="radio" name={name} value={o} defaultChecked={value === o} className="sr-only" />
            {o}
          </label>
        ))}
      </div>
    </fieldset>
  );

  return (
    <form onSubmit={onSubmit} onChange={clear} className="flex flex-col gap-3">
      {choice("weight", ["lb", "kg"], weight, "Weight")}
      {choice("distance", ["mi", "km"], distance, "Distance")}
      <FormError>{error}</FormError>
      <Saved show={saved} />
      <button type="submit" disabled={busy} className={secondaryButton}>{busy ? "Saving…" : "Save units"}</button>
    </form>
  );
}

/** Members choose their emails here; saved in profiles.notifications (news is stored as "product"). */
export function EmailsForm({ userId, notifications }: { userId: string; notifications: Record<string, boolean> }) {
  const { error, saved, busy, save, clear } = useSave();
  const current: EmailPrefs = {
    daily: notifications.daily === true,
    blog: notifications.blog === true || notifications.content === true,
    news: notifications.product === true,
  };

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const p = prefsFromForm(e.currentTarget);
    // "content" is the old name for blog emails; keep it in step so it can't override.
    save(userId, { notifications: { ...notifications, daily: p.daily, blog: p.blog, content: p.blog, product: p.news } });
  }

  return (
    <form onSubmit={onSubmit} onChange={clear} className="flex flex-col gap-3">
      <EmailChoices current={current} />
      <FormError>{error}</FormError>
      <Saved show={saved} />
      <button type="submit" disabled={busy} className={secondaryButton}>{busy ? "Saving…" : "Save emails"}</button>
    </form>
  );
}
