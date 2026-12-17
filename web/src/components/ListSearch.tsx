"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useDeferredValue, useEffect, useMemo, useState, type ComponentProps, type ReactNode } from "react";
import { LogSearch } from "@/components/SiteMetrics";
import { WorkoutCard } from "@/components/WorkoutCard";
import { matchesSearch, normalize, searchScore, suggestSpelling } from "@/lib/siteSearch";

export type ListItem = {
  id: string;
  name: string;
  /** Everything it can be found by, normalized. */
  text: string;
  card?: ReactNode;
  /** A workout, drawn here so its card can name the movement searched for. */
  workout?: ComponentProps<typeof WorkoutCard>["w"];
};

/** Searches already counted on this visit, so coming back to the list doesn't count one twice. */
const counted = new Set<string>();

/**
 * A library list with a search box that narrows it in place (Rob, Dec 17 2026: the only search
 * was the site's search page, which took people away from the list). The filters step aside
 * while there is a search, so results sit right under the box on a phone. The search is kept
 * in the address, so opening a result and going back returns to it.
 */
export function ListSearch({
  items,
  path,
  label,
  placeholder,
  noun,
  plural = `${noun}s`,
  within,
  heading,
  filters,
  empty,
}: {
  items: ListItem[];
  path: "/workouts" | "/movements" | "/stretches";
  label: string;
  placeholder: string;
  /** "workout": what one item is called. */
  noun: string;
  plural?: string;
  /** The chosen filter ("Hero WODs"), when the list is narrowed already. */
  within: string | null;
  heading: ReactNode;
  filters: ReactNode;
  /** Shown when the filters alone leave nothing. */
  empty?: ReactNode;
}) {
  const urlQ = (useSearchParams().get("q") ?? "").slice(0, 80);
  const [text, setText] = useState(urlQ);
  const [written, setWritten] = useState(urlQ);
  const [seenUrl, setSeenUrl] = useState(urlQ);
  // The address changed some other way (back, or the Workouts link): follow it.
  if (urlQ !== seenUrl) {
    setSeenUrl(urlQ);
    if (urlQ !== written) {
      setText(urlQ);
      setWritten(urlQ);
    }
  }

  useEffect(() => {
    const q = text.trim();
    if (q === written) return;
    const t = setTimeout(() => {
      const url = new URL(location.href);
      if (q) url.searchParams.set("q", q);
      else url.searchParams.delete("q");
      setWritten(q);
      window.history.replaceState(null, "", url);
    }, 400);
    return () => clearTimeout(t);
  }, [text, written]);

  const typed = useDeferredValue(normalize(text));
  const { hits, corrected } = useMemo(() => {
    if (!typed) return { hits: items, corrected: null };
    const find = (q: string) =>
      items
        .filter((i) => matchesSearch(i.text, q))
        .map((i) => ({ i, score: searchScore(i.name, i.text, q) }))
        .sort((a, b) => b.score - a.score)
        .map((x) => x.i);
    const found = find(typed);
    if (found.length) return { hits: found, corrected: null };
    const guess = suggestSpelling(typed, items.map((i) => i.text));
    const again = guess ? find(guess) : [];
    return again.length ? { hits: again, corrected: guess } : { hits: [], corrected: null };
  }, [items, typed]);

  // Logged once typing has stopped, so the dashboard gets "thrusters" and not "th", "thr", "thru".
  const [settled, setSettled] = useState<{ q: string; n: number } | null>(null);
  useEffect(() => {
    if (!typed) return;
    const t = setTimeout(() => {
      const key = `${path} ${typed}`;
      if (counted.has(key)) return;
      counted.add(key);
      setSettled({ q: text.trim(), n: hits.length });
    }, 2000);
    return () => clearTimeout(t);
  }, [typed, text, hits.length, path]);

  const q = text.trim();
  const link = "font-semibold text-ink";
  return (
    <>
      {heading}
      <form
        role="search"
        action="/search"
        className="relative"
        onSubmit={(e) => {
          // The list has already narrowed; this just puts the phone's keyboard away.
          e.preventDefault();
          (document.activeElement as HTMLElement | null)?.blur();
        }}
      >
        <label htmlFor="list-q" className="sr-only">{label}</label>
        <input
          id="list-q"
          name="q"
          type="text"
          inputMode="search"
          enterKeyHint="search"
          autoComplete="off"
          autoCorrect="off"
          maxLength={80}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={placeholder}
          className={`h-12 w-full rounded-xl border-[1.5px] border-chip-line bg-surface pl-3.5 text-base text-ink placeholder:text-ink-3 ${text ? "pr-20" : "pr-3.5"}`}
        />
        {text ? (
          <button
            type="button"
            onClick={() => {
              setText("");
              document.getElementById("list-q")?.focus();
            }}
            className="absolute top-0.5 right-1 flex h-11 items-center px-3 text-[15px] font-semibold text-ink underline"
          >
            Clear
          </button>
        ) : null}
      </form>

      {typed ? (
        <p role="status" className="m-0 text-[15px] text-ink-2">
          {corrected ? <>Nothing matched &ldquo;{q}&rdquo;. Showing <strong className="text-ink">{corrected}</strong>: </> : null}
          {hits.length ? (
            <><span className="font-mono font-bold text-ink">{hits.length}</span> {hits.length === 1 ? noun : plural}{within ? ` in ${within}` : ""}. </>
          ) : (
            <>No {plural}{within ? ` in ${within}` : ""} match &ldquo;{q}&rdquo;. </>
          )}
          {within ? <><Link href={`${path}?q=${encodeURIComponent(q)}`} className={link}>Search all {plural}</Link> or </> : null}
          <Link href={`/search?q=${encodeURIComponent(q)}`} className={link}>{within ? "the whole site" : "Search the whole site"}</Link>
        </p>
      ) : (
        filters
      )}

      {hits.length ? (
        <ul className="m-0 grid list-none grid-cols-1 gap-2 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {hits.map((i) => <li key={i.id}>{i.workout ? <WorkoutCard w={i.workout} showCategory={!within} typed={corrected ?? typed} /> : i.card}</li>)}
        </ul>
      ) : typed ? null : empty}

      {settled ? <LogSearch query={settled.q} results={settled.n} path={path} /> : null}
    </>
  );
}
