"use client";

import { useState, useTransition } from "react";
import { deleteResult, sendPasswordEmail, setBlocked, setMemberEmails, setUsername, type Done } from "../actions";

const field = "h-11 w-full max-w-xs rounded-xl border-[1.5px] border-chip-line bg-surface px-3 text-base text-ink";
const primary = "h-11 rounded-xl bg-ink px-4 text-sm font-bold text-ground disabled:opacity-60";
const outline = "h-11 rounded-xl border-[1.5px] border-ink px-4 text-sm font-bold text-ink disabled:opacity-60";

function Status({ s }: { s: Done }) {
  if (!s) return null;
  return <p role="status" className={`m-0 text-sm font-semibold ${s.ok ? "text-ink-2" : "text-accent-text"}`}>{s.message}</p>;
}

export function EmailsBox({ id, email, initial }: { id: string; email: string | null; initial: { daily: boolean; blog: boolean; news: boolean } }) {
  const [lists, setLists] = useState(initial);
  const [s, setS] = useState<Done>(null);
  const [pending, start] = useTransition();
  if (!email) return <p className="m-0 text-sm text-ink-3">Their email address isn&apos;t available, so their emails can&apos;t be changed here.</p>;
  const names: [keyof typeof lists, string][] = [["daily", "The Daily 20"], ["blog", "Blog posts"], ["news", "News"]];
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-4">
        {names.map(([k, label]) => (
          <label key={k} className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={lists[k]} onChange={(e) => setLists({ ...lists, [k]: e.target.checked })} className="h-5 w-5 accent-[var(--accent)]" />
            {label}
          </label>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" disabled={pending} onClick={() => start(async () => setS(await setMemberEmails(id, email, lists)))} className={primary}>{pending ? "Saving…" : "Save emails"}</button>
        <Status s={s} />
      </div>
    </div>
  );
}

export function UsernameBox({ id, current }: { id: string; current: string }) {
  const [name, setName] = useState(current);
  const [s, setS] = useState<Done>(null);
  const [pending, start] = useTransition();
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="m-username" className="text-sm font-bold">Username</label>
      <div className="flex flex-wrap items-center gap-2">
        <input id="m-username" value={name} onChange={(e) => setName(e.target.value)} minLength={3} maxLength={24} className={field} />
        <button type="button" disabled={pending || !name.trim() || name.trim() === current} onClick={() => start(async () => setS(await setUsername(id, name)))} className={primary}>{pending ? "Saving…" : "Change"}</button>
      </div>
      <Status s={s} />
    </div>
  );
}

export function SupportBox({ id, email, blocked, protectedAccount }: { id: string; email: string | null; blocked: boolean | null; protectedAccount: boolean }) {
  const [s, setS] = useState<Done>(null);
  const [pending, start] = useTransition();
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={pending || !email}
          onClick={() => window.confirm(`Email ${email} a link to set a new password?`) && start(async () => setS(await sendPasswordEmail(id)))}
          className={outline}
        >
          Send password email
        </button>
        {protectedAccount || blocked === null ? null : (
          <button
            type="button"
            disabled={pending}
            onClick={() =>
              window.confirm(blocked ? "Let this member sign in again?" : "Block this member from signing in? Their account and history stay; you can unblock them any time.") &&
              start(async () => setS(await setBlocked(id, !blocked)))
            }
            className={blocked ? outline : "h-11 rounded-xl px-4 text-sm font-bold text-accent-text disabled:opacity-60"}
          >
            {blocked ? "Unblock sign-in" : "Block sign-in"}
          </button>
        )}
      </div>
      <p className="m-0 text-[13px] text-ink-3">
        The password email links to homewodrx.com/forgot-password, where they get a code and choose a new password. You never see or set it.
      </p>
      <Status s={s} />
    </div>
  );
}

export function RemoveResult({ memberId, resultId, label }: { memberId: string; resultId: string; label: string }) {
  const [s, setS] = useState<Done>(null);
  const [pending, start] = useTransition();
  return (
    <span className="inline-flex flex-col items-end">
      <button
        type="button"
        disabled={pending}
        onClick={() => window.confirm(`Remove this result?\n\n${label}\n\nThis can't be undone.`) && start(async () => setS(await deleteResult(memberId, resultId)))}
        className="min-h-9 rounded-lg px-2 text-sm font-semibold text-accent-text disabled:opacity-60"
      >
        {pending ? "Removing…" : "Remove"}
      </button>
      {s && !s.ok ? <span role="alert" className="text-xs font-semibold text-accent-text">{s.message}</span> : null}
    </span>
  );
}
