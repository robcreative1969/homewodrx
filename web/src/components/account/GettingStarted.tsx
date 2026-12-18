"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

// A getting-started list on the account page (Rob, Dec 18 2026). Each item ticks itself off
// from what the member has done; the list goes away when all are done or they hide it.

export type StartItem = { key: string; title: string; text: string; href: string; done: boolean };

const HIDDEN = "hwx-getting-started-hidden";
const listeners = new Set<() => void>();
function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}
function readHidden() {
  try { return localStorage.getItem(HIDDEN) === "1"; } catch { return false; }
}

export function GettingStarted({ items }: { items: StartItem[] }) {
  // Hidden on the server and until the browser says otherwise, so it never flashes.
  const hidden = useSyncExternalStore(subscribe, readHidden, () => true);
  const done = items.filter((i) => i.done).length;
  if (hidden || done === items.length) return null;

  function hide() {
    try { localStorage.setItem(HIDDEN, "1"); } catch { /* private mode */ }
    listeners.forEach((l) => l());
  }

  return (
    <section aria-labelledby="getting-started" className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-[18px]">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="getting-started" className="m-0 text-lg font-bold">Getting started</h2>
        <span className="font-mono text-sm text-ink-2">{done} of {items.length} done</span>
      </div>
      <ol className="m-0 flex list-none flex-col p-0">
        {items.map((i) => (
          <li key={i.key} className="border-t border-divider first:border-t-0">
            <Link href={i.href} className="flex min-h-14 items-center gap-3 py-2.5 text-ink no-underline">
              <span
                aria-hidden="true"
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 ${i.done ? "border-accent bg-accent text-accent-ink" : "border-chip-line"}`}
              >
                {i.done ? (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                ) : null}
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className={`text-[17px] font-bold ${i.done ? "text-ink-2 line-through decoration-1" : ""}`}>
                  {i.title}
                  <span className="sr-only">{i.done ? " (done)" : " (not done yet)"}</span>
                </span>
                <span className="text-sm text-ink-2">{i.text}</span>
              </span>
              <span aria-hidden="true" className="text-ink-2">›</span>
            </Link>
          </li>
        ))}
      </ol>
      <button type="button" onClick={hide} className="self-start border-0 bg-transparent p-0 text-sm font-semibold text-ink-2 underline">
        Hide this list
      </button>
    </section>
  );
}
