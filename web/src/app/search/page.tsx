import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { listPosts } from "@/lib/blog";
import { listGear } from "@/lib/shop";
import { categoryLabel } from "@/lib/labels";
import { listMachines } from "@/lib/machines";
import { bodyAreaLabel, listMovements } from "@/lib/movements";
import { listRoutines, listStretches } from "@/lib/stretches";
import { listWorkouts } from "@/lib/workouts";
import { LogSearch } from "@/components/SiteMetrics";

export const metadata: Metadata = {
  title: "Search",
  robots: { index: false, follow: true },
};

type Hit = { href: string; title: string; detail: string; score?: number };

/**
 * Short names the site uses, both ways: a search for "kettlebell" finds "KB Halo" and a
 * search for "KB" finds "Kettlebell Swings" (Rob, Dec 8 2026).
 */
const SYNONYMS: Record<string, string[]> = {
  kb: ["kettlebell"],
  kettlebell: ["kb"],
  db: ["dumbbell"],
  dumbbell: ["db"],
  bb: ["barbell"],
  barbell: ["bb"],
  hspu: ["handstand push"],
  t2b: ["toes to bar"],
  du: ["double under"],
};

/** A word and its simple stems, so "rower" finds "rowing" and "swings" finds "swing". */
function stems(t: string) {
  const out = [t];
  for (const end of ["ers", "er", "ing", "es", "s"]) {
    if (t.length > end.length + 2 && t.endsWith(end)) out.push(t.slice(0, -end.length));
  }
  return out;
}

function normalize(s: string) {
  return s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, " ").trim();
}

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.trim().slice(0, 80) : "";
  const terms = normalize(query).split(" ").filter(Boolean);
  /** Each term's spellings: its stems and its short-name twins (kb ↔ kettlebell). */
  const variants = terms.map((t) => [...stems(t), ...(SYNONYMS[t] ?? SYNONYMS[stems(t).at(-1)!] ?? []).flatMap(stems)]);
  const has = (text: string, v: string) =>
    // Short words ("kb", "db") only as whole words, so "kb" doesn't match inside another word.
    v.length <= 3 ? ` ${text} `.includes(` ${v} `) || text.split(" ").some((w) => w.startsWith(v) && w.length <= v.length + 1) : text.includes(v);
  const matches = (...fields: (string | null | undefined)[]) => {
    const text = normalize(fields.filter(Boolean).join(" "));
    return terms.length > 0 && variants.every((vs) => vs.some((v) => has(text, v)));
  };
  /** 3: the title is what was typed; 2: the title has every word; 1: a match elsewhere (a workout's movements, the muscles). */
  const typed = normalize(query);
  const scoreOf = (title: string) => {
    const t = normalize(title);
    if (t === typed || stems(typed).includes(t) || stems(t).includes(typed)) return 3;
    return matches(title) ? 2 : 1;
  };

  const [workouts, movements, stretches, routines, machines, posts] = await Promise.all([
    listWorkouts(),
    listMovements(),
    listStretches(),
    listRoutines(),
    listMachines(),
    listPosts(),
  ]);
  const counts = {
    workouts: workouts.length,
    movements: movements.length,
    stretches: stretches.length,
    routines: routines.length,
    machines: machines.length,
    posts: posts.length,
    gear: listGear().reduce((n, sec) => n + sec.items.length, 0),
  };
  let groups: { label: string; hits: Hit[] }[] = [];
  if (terms.length) {
    groups = [
      {
        label: "Workouts",
        hits: workouts
          .filter((w) => matches(w.name, w.scheme, ...(w.movements ?? []).map((m) => m.name)))
          .map((w) => ({ href: `/workouts/${w.slug}`, title: w.name, detail: categoryLabel(w.category) })),
      },
      {
        label: "Movements",
        hits: movements
          .filter((m) => matches(m.name, m.muscles, m.equipment_category))
          .map((m) => ({ href: `/movements/${m.slug}`, title: m.name, detail: bodyAreaLabel(m.body_area) })),
      },
      {
        label: "Machines",
        hits: machines
          .filter((m) => matches(m.name, ...(m.muscle_groups ?? [])))
          .map((m) => ({ href: `/machines/${m.slug}`, title: m.name, detail: "Machine" })),
      },
      {
        label: "Stretches",
        hits: [
          ...stretches.filter((s) => matches(s.name)).map((s) => ({ href: `/stretches/${s.slug}`, title: s.name, detail: "Stretch" })),
          ...routines.filter((r) => matches(r.name, r.tagline)).map((r) => ({ href: `/stretch-routines/${r.slug}`, title: r.name, detail: "Stretch routine" })),
        ],
      },
      {
        label: "Gear",
        hits: listGear().flatMap((sec) =>
          sec.items
            .filter((it) => matches(it.name, it.description, sec.title))
            .map((it) => ({ href: `/shop#${sec.id}`, title: it.name, detail: `Gear · ${sec.title}` })),
        ),
      },
      {
        label: "Blog",
        hits: posts
          .filter((p) => matches(p.title, p.excerpt, ...p.tags))
          .map((p) => ({ href: `/blog/${p.slug}`, title: p.title, detail: p.categoryLabel })),
      },
    ]
      .filter((g) => g.hits.length)
      .map((g) => {
        // Best matches first within each group, then groups ordered by their best match, so
        // "kettlebell swings" shows the movement before 29 workouts that include it.
        const hits = g.hits.map((h) => ({ ...h, score: scoreOf(h.title) })).sort((a, b) => b.score - a.score);
        return { ...g, hits, best: hits[0].score };
      })
      .sort((a, b) => b.best - a.best);
  }
  const total = groups.reduce((n, g) => n + g.hits.length, 0);

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 pt-5 pb-8">
      <h1 className="m-0 text-[32px] font-extrabold tracking-tight">Search</h1>
      <form action="/search" role="search" className="flex gap-2">
        <label htmlFor="q" className="sr-only">Search workouts, movements, stretches, gear and the blog</label>
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={query}
          placeholder="Fran, thrusters, hips…"
          className="h-12 min-w-0 flex-1 rounded-xl border-[1.5px] border-chip-line bg-surface px-3.5 text-base text-ink placeholder:text-ink-3"
        />
        <button type="submit" className="h-12 rounded-xl bg-accent px-5 font-bold text-accent-ink">Search</button>
      </form>

      {terms.length ? <LogSearch query={query} results={total} /> : null}
      {terms.length ? (
        <p className="m-0 text-ink-2">
          <span className="font-mono font-bold text-ink">{total}</span> {total === 1 ? "result" : "results"} for &ldquo;{query}&rdquo;
        </p>
      ) : null}

      {groups.map((g) => (
        <section key={g.label} aria-labelledby={`r-${g.label}`} className="flex flex-col gap-2">
          <h2 id={`r-${g.label}`} className="m-0 text-lg font-bold">
            {g.label} <span className="font-mono text-sm text-ink-2">{g.hits.length}</span>
          </h2>
          <HitList hits={g.hits.slice(0, SHOWN)} />
          {/* Long groups show the first few; the rest open in place. */}
          {g.hits.length > SHOWN ? (
            <details className="group">
              <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 font-semibold text-accent-text [&::-webkit-details-marker]:hidden">
                <span className="group-open:hidden">Show all {g.hits.length}</span>
                <span className="hidden group-open:inline">Show fewer</span>
              </summary>
              <HitList hits={g.hits.slice(SHOWN, 80)} />
            </details>
          ) : null}
        </section>
      ))}

      {terms.length && total === 0 ? (
        <p className="m-0 text-ink-2">Nothing matched. Try a shorter word, or one of these:</p>
      ) : null}

      {!terms.length || total === 0 ? <SearchStart counts={counts} /> : null}
    </div>
  );
}

const SHOWN = 6;

function HitList({ hits }: { hits: Hit[] }) {
  return (
    <ul className="m-0 flex list-none flex-col gap-2 p-0">
      {hits.map((h) => (
        <li key={h.href}>
          <Link href={h.href} className="flex items-baseline justify-between gap-3 rounded-2xl border border-line bg-surface px-4 py-3 text-ink no-underline">
            <span className="font-bold">{h.title}</span>
            <span className="shrink-0 text-xs font-semibold text-ink-3">{h.detail}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

// Popular searches with a collection page open that page instead of a search.
const POPULAR_PAGES: Record<string, string> = {
  Kettlebell: "/wods/kettlebell",
  "No equipment": "/wods/no-equipment",
  Rower: "/wods/rower",
  "Wall balls": "/wods/wall-ball",
  "Jump rope": "/wods/jump-rope",
};
const POPULAR = ["Fran", "Murph", "Cindy", "Kettlebell", "No equipment", "Hotel", "Pull-ups", "Rower", "Hips", "Thrusters", "Wall balls", "Jump rope"];

function SearchStart({ counts }: { counts: Record<string, number> }) {
  const browse = [
    { href: "/workouts", label: "Workouts", count: counts.workouts, img: "/images/banners/workouts.jpg" },
    { href: "/movements", label: "Movements", count: counts.movements, img: "/images/banners/movements.jpg" },
    { href: "/stretches", label: "Stretches", count: counts.stretches, img: "/images/banners/stretches.jpg" },
    { href: "/stretch-routines", label: "Stretch routines", count: counts.routines, img: "/images/banners/stretch-routines.jpg" },
    { href: "/machines", label: "Machines", count: counts.machines, img: "/images/banners/machines.jpg" },
    { href: "/blog", label: "Blog", count: counts.posts, img: "/images/blog/case-for-logging-workouts.jpg" },
    { href: "/shop", label: "Gear", count: counts.gear, img: "/images/banners/gear.jpg" },
    { href: "/daily-wod", label: "Today's Daily 20", count: null, img: "/images/banners/daily-20.jpg" },
  ];
  return (
    <>
      <section aria-labelledby="popular" className="flex flex-col gap-2.5">
        <h2 id="popular" className="m-0 text-lg font-bold">Popular searches</h2>
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
          {POPULAR.map((t) => (
            <li key={t}>
              <Link href={POPULAR_PAGES[t] ?? `/search?q=${encodeURIComponent(t)}`} className="flex min-h-11 items-center rounded-full border-[1.5px] border-chip-line bg-surface px-3.5 text-sm font-semibold text-ink no-underline">
                {t}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="browse" className="flex flex-col gap-2.5">
        <h2 id="browse" className="m-0 text-lg font-bold">Browse everything</h2>
        <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-3 lg:grid-cols-4">
          {browse.map((b) => (
            <li key={b.href}>
              <Link href={b.href} className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface text-ink no-underline">
                <span className="relative block aspect-[16/10] w-full bg-surface-muted">
                  <Image src={b.img} alt="" fill sizes="(min-width: 1024px) 240px, (min-width: 640px) 33vw, 50vw" className="object-cover" />
                </span>
                <span className="flex items-baseline justify-between gap-2 px-3.5 py-3">
                  <span className="font-bold">{b.label}</span>
                  {b.count != null ? <span className="font-mono text-xs text-ink-2">{b.count}</span> : null}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
