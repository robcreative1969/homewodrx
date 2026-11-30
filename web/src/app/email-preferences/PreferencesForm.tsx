"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Card } from "@/components/Card";
import { EmailChoices, prefsFromForm, type EmailPrefs } from "@/components/account/EmailChoices";
import { FormError, primaryButton, secondaryButton } from "@/components/account/ui";
import { supabaseAnonKey, supabaseUrl } from "@/lib/supabase/env";

type Loaded = { email: string } & EmailPrefs;

async function call(body: Record<string, unknown>) {
  const res = await fetch(`${supabaseUrl()}/functions/v1/subscribe`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: supabaseAnonKey(), Authorization: `Bearer ${supabaseAnonKey()}` },
    body: JSON.stringify(body),
  }).catch(() => {
    throw new Error("We couldn't reach HomeWODRx. Check your connection and try again.");
  });
  const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) throw new Error(typeof json.error === "string" ? json.error : "Something went wrong. Please try again.");
  return json;
}

export function PreferencesForm() {
  const params = useSearchParams();
  const sid = params.get("sid") ?? "";
  const token = params.get("token") ?? "";
  const [state, setState] = useState<
    { kind: "loading" } | { kind: "ready"; data: Loaded } | { kind: "gone" } | { kind: "error"; message: string }
  >({ kind: "loading" });
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const missing = !sid || !token;

  useEffect(() => {
    if (missing) return;
    call({ action: "get", sid, token })
      .then((j) => setState(j.found ? { kind: "ready", data: j as unknown as Loaded } : { kind: "gone" }))
      .catch((e: Error) => setState({ kind: "error", message: e.message }));
  }, [missing, sid, token]);

  async function save(prefs: EmailPrefs) {
    setBusy(true);
    setSaved(false);
    setError(null);
    try {
      await call({ action: "set", sid, token, ...prefs });
      if (!prefs.daily && !prefs.blog && !prefs.news) setState({ kind: "gone" });
      else {
        setState((s) => (s.kind === "ready" ? { kind: "ready", data: { ...s.data, ...prefs } } : s));
        setSaved(true);
      }
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  }

  const promo = (
    <Card>
      <p className="m-0 text-[17px] font-bold">Want more? Create a free account.</p>
      <p className="m-0 text-[15px] text-ink-2">Log every workout, chase your PRs, build your streak and take on challenges.</p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Link href="/signup" className={primaryButton}>Create a free account</Link>
        <Link href="/free-account" className={secondaryButton}>See what&apos;s included</Link>
      </div>
    </Card>
  );

  if (missing) return <p role="alert" className="m-0 text-ink-2">This page needs the link from one of your HomeWODRx emails. Or email hello@homewodrx.com and we&apos;ll sort it out.</p>;
  if (state.kind === "loading") return <p className="m-0 text-ink-2">Loading…</p>;
  if (state.kind === "error") {
    const help = state.message.includes("hello@homewodrx.com") ? "" : " If it keeps happening, email hello@homewodrx.com.";
    return <p role="alert" className="m-0 text-ink-2">{state.message}{help}</p>;
  }
  if (state.kind === "gone") {
    return (
      <>
        <p role="status" className="m-0 text-[17px] text-ink-2">
          You&apos;re unsubscribed from all HomeWODRx emails. Today&apos;s workout is always on{" "}
          <Link href="/daily-wod" className="font-semibold text-accent-text">The Daily 20</Link>.
        </p>
        {promo}
      </>
    );
  }

  return (
    <>
      <p className="m-0 text-[17px] text-ink-2">Choose the emails you get at {state.data.email}.</p>
      <Card>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save(prefsFromForm(e.currentTarget));
          }}
          onChange={() => setSaved(false)}
          className="flex flex-col gap-3"
        >
          <EmailChoices current={state.data} />
          <FormError>{error}</FormError>
          {saved ? <p role="status" className="m-0 text-sm font-semibold">Saved.</p> : null}
          <button type="submit" disabled={busy} className={primaryButton}>{busy ? "Saving…" : "Save"}</button>
        </form>
      </Card>
      <button
        type="button"
        disabled={busy}
        onClick={() => save({ daily: false, blog: false, news: false })}
        className="self-start border-0 bg-transparent p-0 text-[15px] font-semibold text-ink-2 underline underline-offset-2"
      >
        Unsubscribe from all emails
      </button>
      {promo}
    </>
  );
}
