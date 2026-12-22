"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useDeferredValue, useEffect, useMemo, useState, type ComponentProps, type ReactNode } from "react";
import { LogSearch } from "@/components/SiteMetrics";
import { WorkoutCard } from "@/components/WorkoutCard";
import type { OtherList } from "@/lib/listSearch";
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

/** What the other lists found, by list and search, so typing back to one doesn't ask again. */
const elsewhere = new Map<string, OtherList[]>();

const LISTS: Record<OtherList["path"], [one: string, many: string]> = {
  "/workouts": ["workout", "workouts"],
  "/movements": ["movement", "movements"],
  "/stretches": ["stretch", "stretches"],
  "/stretch-routines": ["stretch routine", "stretch routines"],
  pages: ["page", "pages"],
};

/** "movements", "movements and stretches", "movements, stretches and stretch routines". */
const listed = (names: string[]) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);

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
  const missed = useMemo(() => !!typed && !items.some((i) => matchesSearch(i.text, typed)), [items, typed]);
  const askKey = `${path} ${typed}`;
  const [answer, setAnswer] = useState<{ key: string; lists: OtherList[] } | null>(null);
  // Nothing in this list: see what the others have, once typing pauses.
  useEffect(() => {
    if (!missed) return;
    const stop = new AbortController();
    const known = elsewhere.get(askKey);
    const t = setTimeout(async () => {
      let lists = known;
      if (!lists) {
        try {
          const res = await Promise.race([
            fetch(`/api/list-search?q=${encodeURIComponent(typed)}&from=${path}`, { signal: stop.signal }),
            new Promise<never>((_, no) => setTimeout(() => no(new Error("slow")), 4000)),
          ]);
          if (!res.ok) throw new Error(String(res.status));
          lists = ((await res.json()) as { lists: OtherList[] }).lists;
          elsewhere.set(askKey, lists);
        } catch {
          // The list's own answer still stands, with its link to the full search.
          lists = [];
        }
      }
      if (!stop.signal.aborted) setAnswer({ key: askKey, lists });
    }, known ? 0 : 250);
    return () => {
      clearTimeout(t);
      stop.abort();
    };
  }, [missed, askKey, typed, path]);
  const others = missed && answer?.key === askKey ? answer.lists : null;
  const looking = missed && !others;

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
    // Another list has these very words: they aren't a misspelling.
    if (others?.length) return { hits: [], corrected: null };
    const guess = suggestSpelling(typed, items.map((i) => i.text));
    const again = guess ? find(guess) : [];
    return again.length ? { hits: again, corrected: guess } : { hits: [], corrected: null };
  }, [items, typed, others]);

  const found = hits.length || (others ?? []).reduce((n, l) => n + l.total, 0);
  // Logged once typing has stopped, so the dashboard gets "thrusters" and not "th", "thr", "thru".
  const [settled, setSettled] = useState<{ q: string; n: number } | null>(null);
  useEffect(() => {
    if (!typed || looking) return;
    const t = setTimeout(() => {
      const key = `${path} ${typed}`;
      if (counted.has(key)) return;
      counted.add(key);
      setSettled({ q: text.trim(), n: found });
    }, 2000);
    return () => clearTimeout(t);
  }, [typed, text, found, looking, path]);

  const named = (others ?? []).filter((l) => l.path !== "pages").map((l) => LISTS[l.path][1]);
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

      {typed && looking && !hits.length ? (
        <p role="status" className="m-0 text-[15px] text-ink-2">Searching…</p>
      ) : typed ? (
        <p role="status" className="m-0 text-[15px] text-ink-2">
          {corrected ? <>Nothing matched &ldquo;{q}&rdquo;. Showing <strong className="text-ink">{corrected}</strong>: </> : null}
          {hits.length ? (
            <><span className="font-mono font-bold text-ink">{hits.length}</span> {hits.length === 1 ? noun : plural}{within ? ` in ${within}` : ""}. </>
          ) : (
            <>No {plural}{within ? ` in ${within}` : ""} match &ldquo;{q}&rdquo;{named.length ? <>, but {listed(named)} do</> : null}. </>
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

      {(others ?? []).map((l) => (
        <section key={l.path} aria-label={`Matching ${LISTS[l.path][1]}`} className="flex flex-col gap-2">
          <h2 className="m-0 text-xl font-bold">
            {l.path === "pages" ? "On the site" : <><span className="font-mono">{l.total}</span> {LISTS[l.path][l.total === 1 ? 0 : 1]}</>}
          </h2>
          <ul className="m-0 grid list-none grid-cols-1 gap-2 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {l.hits.map((h) => (
              <li key={h.href + h.name}>
                <Link href={h.href} className="flex h-full flex-col gap-0.5 rounded-2xl border border-line bg-surface px-4 py-3 text-ink no-underline">
                  <span className="text-[17px] font-bold">{h.name}</span>
                  <span className="text-sm text-ink-2">{h.detail}</span>
                </Link>
              </li>
            ))}
          </ul>
          {l.total > l.hits.length ? (
            <Link href={l.path === "/stretch-routines" ? `/search?q=${encodeURIComponent(q)}&type=stretches` : `${l.path}?q=${encodeURIComponent(q)}`} className={`flex min-h-11 items-center self-start ${link}`}>See all {l.total} {LISTS[l.path][1]}</Link>
          ) : null}
        </section>
      ))}

      {settled ? <LogSearch query={settled.q} results={settled.n} path={path} /> : null}
    </>
  );
}
