"use client";

import { useEffect, useState, useTransition } from "react";
import { previewDaily, testDaily, type DailyPreview as Preview, type SendState } from "./actions";

const tab = "h-10 rounded-lg px-3 text-sm font-bold text-ink aria-pressed:bg-ink aria-pressed:text-ground";

/** The Daily 20 email exactly as it goes out, for today or tomorrow, as a member or a sign-up gets it. */
export function DailyPreview({ today, tomorrow }: { today: string; tomorrow: string }) {
  const [date, setDate] = useState(today);
  const [as, setAs] = useState<"member" | "subscriber">("member");
  const [preview, setPreview] = useState<Preview | null>(null);
  const [sent, setSent] = useState<SendState>(null);
  const [loading, startLoad] = useTransition();
  const [sending, startSend] = useTransition();

  useEffect(() => {
    startLoad(async () => setPreview(await previewDaily({ date, as })));
  }, [date, as]);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <div className="flex gap-1 rounded-xl bg-surface-muted p-1" role="group" aria-label="Which day">
          <button type="button" className={tab} aria-pressed={date === today} onClick={() => { setSent(null); setDate(today); }}>Today</button>
          <button type="button" className={tab} aria-pressed={date === tomorrow} onClick={() => { setSent(null); setDate(tomorrow); }}>Tomorrow</button>
        </div>
        <div className="flex gap-1 rounded-xl bg-surface-muted p-1" role="group" aria-label="Which version">
          <button type="button" className={tab} aria-pressed={as === "member"} onClick={() => { setSent(null); setAs("member"); }}>Member</button>
          <button type="button" className={tab} aria-pressed={as === "subscriber"} onClick={() => { setSent(null); setAs("subscriber"); }}>Sign-up</button>
        </div>
      </div>
      <p className="m-0 text-[13px] text-ink-3">
        {as === "member" ? "What members with the Daily 20 on get." : "What sign-ups without an account get: a welcome line on their first one and a free account invite."}
      </p>
      {preview?.ok ? (
        <>
          <p className="m-0 text-sm"><span className="font-semibold">Subject:</span> {preview.subject}</p>
          <iframe title="Daily 20 email" srcDoc={preview.html} sandbox="" className={`h-[640px] w-full rounded-xl border border-line bg-white ${loading ? "opacity-50" : ""}`} />
        </>
      ) : preview ? (
        <p className="m-0 text-sm text-accent-text">{preview.message}</p>
      ) : (
        <p className="m-0 text-sm text-ink-2">Loading…</p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" disabled={sending || !preview?.ok} onClick={() => startSend(async () => setSent(await testDaily({ date, as })))} className="h-12 rounded-xl border-[1.5px] border-ink px-5 font-bold text-ink disabled:opacity-60">
          {sending ? "Sending…" : "Send me a test"}
        </button>
        {sent ? <p role="status" className={`m-0 text-sm font-semibold ${sent.ok ? "text-ink" : "text-accent-text"}`}>{sent.message}</p> : null}
      </div>
    </div>
  );
}
