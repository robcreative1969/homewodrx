import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { listPosts } from "@/lib/blog";
import { postImage } from "@/lib/blogImages";
import { listGear } from "@/lib/shop";
import { categoryLabel } from "@/lib/labels";
import { listMachines } from "@/lib/machines";
import { bodyAreaLabel, inEquipmentGroup, listMovements, movementPages } from "@/lib/movements";
import { stretchIndex } from "@/lib/muscles";
import { focusLabels, listRoutines, listStretches, modalityLabel } from "@/lib/stretches";
import { listWorkouts } from "@/lib/workouts";
import { equipmentLabel } from "@/lib/builderOptions";
import { youtubeId, youtubeThumbnail } from "@/lib/youtube";
import { WorkoutCard } from "@/components/WorkoutCard";
import { LogSearch } from "@/components/SiteMetrics";
import { findPages } from "@/lib/sitePages";
import { gearWords, matchesSearch, nameScore, normalize, routineText, searchScore, stretchText, suggestSpelling, workoutText } from "@/lib/siteSearch";

export const metadata: Metadata = {
  title: "Search",
  robots: { index: false, follow: true },
};

// Search results (Rob, Dec 8 2026: the old page was one long list in a fixed order, so
// "kettlebell swings" showed 29 workouts before the movement itself). Now:
// - the best match on top, as a big card with what it is and where to go next;
// - tabs to see one kind of result at a time;
// - each kind as a grid of cards, best matches first, kinds ordered by their best match.

type Kind = "pages" | "movements" | "workouts" | "stretches" | "machines" | "gear" | "blog";
type WorkoutItem = Awaited<ReturnType<typeof listWorkouts>>[number];
type Hit = {
  href: string;
  title: string;
  /** The small line under the title: body area and gear, a category, a focus. */
  detail: string;
  img?: string;
  /** Longer text for the top card. */
  blurb?: string;
  workout?: WorkoutItem;
  /** Another name that counts as its title. */
  alias?: string | null;
  /** Covered on the main movement's page (500m Row). */
  part?: boolean;
  score: number;
};

const KINDS: { kind: Kind; label: string }[] = [
  { kind: "pages", label: "Pages" },
  { kind: "movements", label: "Movements" },
  { kind: "workouts", label: "Workouts" },
  { kind: "stretches", label: "Stretches" },
  { kind: "machines", label: "Machine guides" },
  { kind: "gear", label: "Gear" },
  { kind: "blog", label: "Blog" },
];

const thumb = (url: string | null | undefined) => {
  const id = youtubeId(url);
  return id ? youtubeThumbnail(id) : undefined;
};

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const { q, type } = await searchParams;
  const query = typeof q === "string" ? q.trim().slice(0, 80) : "";
  const only = KINDS.find((k) => k.kind === type)?.kind ?? null;
  const [workouts, movements, stretches, routines, machines, posts, pages, stretchMuscles] = await Promise.all([
    listWorkouts(),
    listMovements(),
    listStretches(),
    listRoutines(),
    listMachines(),
    listPosts(),
    movementPages(),
    stretchIndex(),
  ]);
  const counts = {
    workouts: workouts.length,
    movements: movements.filter((m) => !pages.isPart(m.slug)).length,
    stretches: stretches.length,
    routines: routines.length,
    machines: movements.filter((m) => !pages.isPart(m.slug) && inEquipmentGroup(m, "machines")).length,
    posts: posts.length,
    gear: listGear().reduce((n, sec) => n + sec.items.length, 0),
  };

  type Group = { kind: Kind; label: string; hits: Hit[]; best: number };
  /** wide: also look in gear descriptions and routine taglines, where a word is often only mentioned in passing. */
  const find = (typed: string, wide = false): Group[] => {
    if (!typed) return [];
    const matches = (...fields: (string | null | undefined)[]) => matchesSearch(normalize(fields.filter(Boolean).join(" ")), typed);
    const scoreOf = (title: string) => nameScore(title, typed);
    const raw: Record<Kind, Omit<Hit, "score">[]> = {
      pages: findPages(typed).map((p) => ({ href: p.href, title: p.name, detail: p.detail })),
      movements: movements
        .filter((m) => matches(m.name, m.muscles, gearWords(m.equipment_category), pages.machineName(m.machine_id)))
        .map((m) => ({
          // Its machine's name finds it too, when the two share a page ("leg extension machine").
          alias: pages.machineFor(m.slug) ? pages.machineName(m.machine_id) : null,
          part: pages.isPart(m.slug),
          href: pages.hrefFor(m.slug),
          title: m.name,
          detail: [bodyAreaLabel(m.body_area), m.equipment_category && m.equipment_category !== "bodyweight" ? equipmentLabel(m.equipment_category) : "No gear"].join(" · "),
          img: thumb(m.youtube_url),
          blurb: m.muscles ? `Works: ${m.muscles}` : undefined,
        })),
      workouts: workouts
        .filter((w) => matchesSearch(workoutText(w), typed))
        .map((w) => ({ href: `/workouts/${w.slug}`, title: w.name, detail: categoryLabel(w.category), workout: w })),
      stretches: [
        ...stretches.filter((s) => matchesSearch(stretchText({ name: s.name, kind: modalityLabel(s.modality), focus: focusLabels(s.focus), muscles: stretchMuscles.get(s.slug)?.main ?? [] }), typed)).map((s) => ({
          href: `/stretches/${s.slug}`,
          title: s.name,
          detail: s.sides ? "Stretch · each side" : "Stretch",
          img: thumb(s.youtube_url),
        })),
        ...routines.filter((r) => matchesSearch(routineText({ name: r.name, kind: r.modality, focus: focusLabels(r.focus) }), typed) || (wide && matches(r.name, r.tagline))).map((r) => ({
          href: `/stretch-routines/${r.slug}`,
          title: r.name,
          detail: "Stretch routine",
          blurb: r.tagline ?? undefined,
        })),
      ],
      machines: machines
        .filter((m) => !pages.sharedMachines.has(m.slug) && matches(m.name, ...(m.muscle_groups ?? [])))
        .map((m) => ({ href: `/machines/${m.slug}`, title: m.name, detail: "Movements, setup and safety" })),
      gear: listGear().flatMap((sec) =>
        sec.items
          .filter((it) => matches(it.name, sec.title, wide ? it.description : null))
          .map((it) => ({ href: `/shop#${sec.id}`, title: it.name, detail: `Gear · ${sec.title}`, blurb: it.description })),
      ),
      blog: posts
        .filter((p) => matches(p.title, p.excerpt, ...p.tags))
        .map((p) => ({ href: `/blog/${p.slug}`, title: p.title, detail: p.categoryLabel, img: postImage(p.slug)?.src, blurb: p.excerpt })),
    };
    return KINDS.map(({ kind, label }) => {
      // Best matches first within each kind.
      const all = raw[kind]
        .map((h) => ({ ...h, score: Math.max(h.workout ? searchScore(h.title, workoutText(h.workout), typed) : scoreOf(h.title), h.alias ? scoreOf(h.alias) : 0) }))
        .sort((a, b) => b.score - a.score || Number(!!a.part) - Number(!!b.part));
      // The rowing distances share one page: show it once, under the name that matches best.
      const seen = new Set<string>();
      const hits = kind === "movements" ? all.filter((h) => !seen.has(h.href) && seen.add(h.href)) : all;
      return { kind, label, hits, best: hits[0]?.score ?? 0 };
    })
      .filter((g) => g.hits.length)
      // Kinds ordered by their best match; ties keep the order above (movements first).
      .sort((a, b) => b.best - a.best);
  };
  const typed = normalize(query);
  let groups = find(typed);
  if (!groups.length) groups = find(typed, true);
  // Nothing found: try the closest spelling the site knows, and say so on the page.
  let corrected: string | null = null;
  if (typed && !groups.length) {
    const guess = suggestSpelling(typed, [
      ...workouts.flatMap((w) => [w.name, ...(w.movements ?? []).map((m) => m.name)]),
      ...movements.flatMap((m) => [m.name, m.muscles ?? ""]),
      ...stretches.map((s) => s.name),
      ...routines.map((r) => r.name),
      ...machines.flatMap((m) => [m.name, ...(m.muscle_groups ?? [])]),
      ...listGear().flatMap((sec) => [sec.title, ...sec.items.map((it) => it.name)]),
      ...posts.flatMap((p) => [p.title, ...p.tags]),
    ]);
    const again = guess ? find(guess) : [];
    if (again.length) {
      groups = again;
      corrected = guess;
    }
  }
  const total = groups.reduce((n, g) => n + g.hits.length, 0);
  // The top card: only a clear winner. Its title is what was typed ("kettlebell swings"), or
  // it is the one result whose title has every word. A broad search ("KB") gets none.
  const strong = groups.flatMap((g) => g.hits.filter((h) => h.score >= 2));
  const topGroup = !only && groups[0] && (groups[0].best === 3 || (groups[0].best === 2 && strong.length === 1)) ? groups[0] : null;
  const top = topGroup?.hits[0] ?? null;
  const shownGroups = only ? groups.filter((g) => g.kind === only) : groups;
  const href = (kind: Kind | null) => `/search?q=${encodeURIComponent(query)}${kind ? `&type=${kind}` : ""}`;

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-5 px-4 pt-5 pb-8">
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

      {typed ? <LogSearch query={query} results={total} /> : null}

      {corrected ? (
        <p role="status" className="m-0 text-ink-2">
          Nothing matched &ldquo;{query}&rdquo;. Showing results for <strong className="text-ink">{corrected}</strong>.
        </p>
      ) : null}

      {typed && total ? (
        // One kind at a time, or all of them. Wraps to more lines rather than scrolling sideways (Rob, Dec 8).
        <nav aria-label="Kinds of results">
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {[{ kind: null, label: "All", n: total }, ...groups.map((g) => ({ kind: g.kind, label: g.label, n: g.hits.length }))].map((t) => {
              const on = only === t.kind;
              return (
                <li key={t.label}>
                  <Link
                    href={href(t.kind)}
                    aria-current={on ? "page" : undefined}
                    className={`flex h-10 items-center gap-1.5 rounded-full border-[1.5px] px-4 text-[15px] font-semibold whitespace-nowrap no-underline ${on ? "border-ink bg-ink text-surface" : "border-chip-line bg-surface text-ink"}`}
                  >
                    {t.label}
                    <span className={`font-mono text-[13px] ${on ? "text-surface/70" : "text-ink-3"}`}>{t.n}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      ) : null}

      {top && topGroup ? (
        <TopMatch
          hit={top}
          kind={topGroup.kind}
          also={
            // A movement on top: the workouts that use it are one tap away.
            topGroup.kind === "movements" && groups.some((g) => g.kind === "workouts")
              ? { href: href("workouts"), label: `Workouts with it (${groups.find((g) => g.kind === "workouts")!.hits.length})` }
              : undefined
          }
        />
      ) : null}

      {shownGroups.map((g) => {
        // The top card isn't repeated in its own group.
        const hits = g === topGroup ? g.hits.slice(1) : g.hits;
        if (!hits.length) return null;
        const limit = only ? 120 : SHOWN;
        return (
          <section key={g.kind} aria-labelledby={`r-${g.kind}`} className="flex flex-col gap-2.5">
            <div className="flex items-baseline justify-between gap-3">
              <h2 id={`r-${g.kind}`} className="m-0 text-lg font-bold">
                {g === topGroup && !only ? `More ${g.label.toLowerCase()}` : g.label} <span className="font-mono text-sm font-normal text-ink-2">{hits.length}</span>
              </h2>
              {!only && hits.length > SHOWN ? (
                <Link href={href(g.kind)} className="text-[15px] font-semibold text-accent-text">See all {hits.length}</Link>
              ) : null}
            </div>
            <ul className="m-0 grid list-none grid-cols-1 gap-2.5 p-0 sm:grid-cols-2 lg:grid-cols-3">
              {hits.slice(0, limit).map((h) => (
                <li key={h.href} className="flex [&>a]:w-full">
                  {h.workout ? <WorkoutCard w={h.workout} showCategory typed={corrected ?? typed} /> : <HitCard hit={h} />}
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      {typed && total === 0 ? (
        <p className="m-0 text-ink-2">Nothing matched &ldquo;{query}&rdquo;. Try a shorter word, or one of these:</p>
      ) : null}

      {!typed || total === 0 ? <SearchStart counts={counts} /> : null}
    </div>
  );
}

const SHOWN = 6;

const NEXT_STEP: Record<Kind, string> = {
  pages: "Open the page",
  movements: "How to do it",
  workouts: "Open the workout",
  stretches: "How to do it",
  machines: "How to use it",
  gear: "See the gear",
  blog: "Read the post",
};

/** The best match, big: picture, what it is, and the obvious next step. */
function TopMatch({ hit, kind, also }: { hit: Hit; kind: Kind; also?: { href: string; label: string } }) {
  return (
    <section aria-label="Best match" className="overflow-hidden rounded-2xl border border-line bg-surface sm:grid sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      {hit.img ? (
        <span className="relative block aspect-video w-full bg-surface-muted sm:aspect-auto sm:h-full sm:min-h-48">
          <Image src={hit.img} alt="" fill sizes="(min-width: 640px) 400px, 100vw" className="object-cover" priority />
        </span>
      ) : null}
      <div className={`flex flex-col gap-2 p-[18px] ${hit.img ? "" : "sm:col-span-2"}`}>
        <span className="text-[13px] font-semibold tracking-[1.5px] text-accent-text uppercase">Best match</span>
        <h2 className="m-0 text-[26px] leading-tight font-extrabold tracking-tight">{hit.title}</h2>
        <span className="text-sm font-semibold text-ink-2">{hit.detail}</span>
        {hit.workout ? (
          <span className="text-[15px] text-ink-2">{(hit.workout.movements ?? []).map((m) => m.name).join(", ")}</span>
        ) : hit.blurb ? (
          <span className="line-clamp-3 text-[15px] text-ink-2">{hit.blurb}</span>
        ) : null}
        <div className="mt-1 flex flex-wrap gap-2">
          <Link href={hit.href} className="flex h-12 flex-1 items-center justify-center rounded-xl bg-accent px-5 font-bold text-accent-ink no-underline sm:flex-none">
            {NEXT_STEP[kind]}
          </Link>
          {also ? (
            <Link href={also.href} className="flex h-12 flex-1 items-center justify-center rounded-xl border-[1.5px] border-chip-line px-5 font-bold text-ink no-underline sm:flex-none">
              {also.label}
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/** One result: a thumbnail when there is one, the name, and what it is. */
function HitCard({ hit }: { hit: Hit }) {
  return (
    <Link href={hit.href} className="flex min-h-[72px] w-full items-center gap-3 rounded-2xl border border-line bg-surface p-2.5 pr-4 text-ink no-underline">
      {hit.img ? (
        <span className="relative block h-14 w-24 shrink-0 overflow-hidden rounded-xl bg-surface-muted">
          <Image src={hit.img} alt="" fill sizes="96px" className="object-cover" />
        </span>
      ) : null}
      <span className={`flex min-w-0 flex-col ${hit.img ? "" : "pl-1.5"}`}>
        <span className="font-bold">{hit.title}</span>
        <span className="text-[13px] text-ink-2">{hit.detail}</span>
      </span>
    </Link>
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
    { href: "/movements?equipment=machines", label: "Machine movements", count: counts.machines, img: "/images/banners/machines.jpg" },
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
