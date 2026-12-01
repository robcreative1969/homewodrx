"use client";

import { useState, useTransition } from "react";
import { savePerson, type Lists, type SendState } from "./actions";

export type Person = { email: string; daily: boolean; blog: boolean; news: boolean; account: boolean; box: boolean; since: string };

const Tick = ({ on }: { on: boolean }) => (on ? <span aria-label="Yes" className="font-bold text-ink">✓</span> : <span aria-label="No" className="text-ink-3">–</span>);
const NAMES: [keyof Lists, string][] = [["daily", "Daily 20"], ["blog", "Blog"], ["news", "News"]];
const small = "h-9 rounded-lg px-3 text-sm font-bold";

function Row({ p }: { p: Person }) {
  const [editing, setEditing] = useState(false);
  const [lists, setLists] = useState<Lists>({ daily: p.daily, blog: p.blog, news: p.news });
  const [state, setState] = useState<SendState>(null);
  const [pending, start] = useTransition();
  const save = (l: Lists) =>
    start(async () => {
      const r = await savePerson(p.email, l, { account: p.account, box: p.box });
      setState(r);
      if (r?.ok) setEditing(false);
    });
  const remove = () => {
    const what = p.account ? "This turns off all their emails. Their account stays." : "This removes them from the email list.";
    if (window.confirm(`${p.email}\n\n${what}`)) save({ daily: false, blog: false, news: false });
  };
  const via = p.account && p.box ? "Account + sign-up box" : p.account ? "Account" : "Sign-up box";
  const since = p.since ? new Date(p.since).toLocaleString("en-US", { timeZone: "America/New_York", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }) : "—";

  return (
    <>
      <tr className="border-t border-divider align-middle">
        <td className="py-2 pr-3 select-all">{p.email}</td>
        {NAMES.map(([k, name]) => (
          <td key={k} className="py-2 pr-3 text-center">
            {editing ? (
              <input type="checkbox" aria-label={`${name} for ${p.email}`} checked={lists[k]} onChange={(e) => setLists({ ...lists, [k]: e.target.checked })} className="h-5 w-5 accent-[var(--accent)]" />
            ) : (
              <Tick on={p[k]} />
            )}
          </td>
        ))}
        <td className="py-2 pr-3 text-ink-2">{via}</td>
        <td className="py-2 pr-3 whitespace-nowrap tabular-nums">{since}</td>
        <td className="py-2 whitespace-nowrap text-right">
          {editing ? (
            <span className="inline-flex gap-1">
              <button type="button" disabled={pending} onClick={() => save(lists)} className={`${small} bg-ink text-ground disabled:opacity-60`}>{pending ? "Saving…" : "Save"}</button>
              <button type="button" disabled={pending} onClick={() => { setEditing(false); setLists({ daily: p.daily, blog: p.blog, news: p.news }); setState(null); }} className={`${small} text-ink`}>Cancel</button>
            </span>
          ) : (
            <span className="inline-flex gap-1">
              <button type="button" onClick={() => { setState(null); setEditing(true); }} className={`${small} border-[1.5px] border-line text-ink`}>Edit</button>
              <button type="button" disabled={pending} onClick={remove} className={`${small} text-accent-text disabled:opacity-60`}>{p.account ? "Turn off" : "Remove"}</button>
            </span>
          )}
        </td>
      </tr>
      {state ? (
        <tr>
          <td colSpan={7} role="status" className={`pb-2 text-sm font-semibold ${state.ok ? "text-ink-2" : "text-accent-text"}`}>{state.message}</td>
        </tr>
      ) : null}
    </>
  );
}

/** Who gets which email, with Edit and Remove on each address. */
export function EmailList({ people }: { people: Person[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[820px] border-collapse text-sm">
        <thead>
          <tr className="text-left text-ink-3">
            <th className="py-2 pr-3 font-semibold">Email</th>
            {NAMES.map(([k, name]) => <th key={k} className="py-2 pr-3 text-center font-semibold">{name}</th>)}
            <th className="py-2 pr-3 font-semibold">Chosen on</th>
            <th className="py-2 pr-3 font-semibold">Since</th>
            <th className="py-2"><span className="sr-only">Change</span></th>
          </tr>
        </thead>
        <tbody>
          {people.map((p) => <Row key={`${p.email.toLowerCase()}|${p.daily}${p.blog}${p.news}`} p={p} />)}
        </tbody>
      </table>
    </div>
  );
}
