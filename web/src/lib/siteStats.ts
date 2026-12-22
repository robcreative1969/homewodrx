import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

// Site metrics from public.site_events (cookie-free; see site/migrations/2026-11-20_site_metrics.sql).
// Only real visitors to the live site count: the preview and local copies are left out.
const LIVE_HOSTS = ["homewodrx.com", "www.homewodrx.com"];

// Automated traffic the bot filter can't catch (it poses as a normal browser). Since Nov 22,
// 2026 a program in Singapore reads the site page by page around the clock: one page per
// "visitor", no referrer, always desktop. Left out of every count and shown on its own line.
// Nothing is deleted; remove a country here to count it again.
const AUTOMATED_COUNTRIES = new Set(["SG"]);

// Bots that pose as one-off visitors (Dec 2026: up to three in four "visitors" on some days):
// a single page, no referrer and no tagged link, on a desktop, from outside the US. Real
// visitors from Google or a social link, US visitors and anyone who opens a second page
// still count. Worked out per visitor per day, before counting.
type Visit = { views: number; referred: boolean; device: string | null; country: string | null };
function oneHitBots(rows: Event[]) {
  const visits = new Map<string, Visit>();
  for (const e of rows) {
    if (e.kind !== "view" || !e.visitor) continue;
    const key = `${dayKey(e.at)}|${e.visitor}`;
    const v = visits.get(key) ?? { views: 0, referred: false, device: e.device, country: e.country };
    v.views++;
    if (e.referrer || e.utm_source) v.referred = true;
    visits.set(key, v);
  }
  const bots = new Set<string>();
  for (const [key, v] of visits) if (v.views === 1 && !v.referred && v.device === "desktop" && v.country !== "US") bots.add(key);
  return bots;
}

function isAutomated(e: Event, bots: Set<string>) {
  if (e.kind !== "view") return false;
  if (e.country && AUTOMATED_COUNTRIES.has(e.country)) return true;
  return !!e.visitor && bots.has(`${dayKey(e.at)}|${e.visitor}`);
}

type Event = {
  at: string;
  kind: "view" | "search";
  path: string;
  referrer: string | null;
  device: string | null;
  country: string | null;
  visitor: string | null;
  query: string | null;
  results: number | null;
  // From the landing page's UTM tags (utm_source etc.), first page of a visit only.
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
};

const COLUMNS = "at,kind,path,referrer,device,country,visitor,query,results";
const UTM_COLUMNS = ",utm_source,utm_medium,utm_campaign";
let hasUtm = true;

/**
 * Reads site_events with the UTM columns, or without them if the database doesn't have
 * them yet (site/migrations/2026-12-02_site_events_utm.sql adds them), so the dashboard
 * works either way.
 */
async function readEvents(supabase: SupabaseClient, apply: (q: ReturnType<ReturnType<SupabaseClient["from"]>["select"]>) => PromiseLike<{ data: unknown; error: { code?: string; message: string } | null }>) {
  if (hasUtm) {
    const res = await apply(supabase.from("site_events").select(COLUMNS + UTM_COLUMNS));
    if (!res.error) return res;
    if (res.error.code !== "42703") return res;
    hasUtm = false;
  }
  return apply(supabase.from("site_events").select(COLUMNS));
}

export type Count = { label: string; count: number };
/** automated: page views flagged as bots that day (counted in views only when bots are included). */
export type Day = { day: string; views: number; visitors: number; automated: number };

/** "instagram bio (tag)": where a tagged link was posted. Untagged visits use the referrer. */
function sourceLabel(e: Event) {
  if (!e.utm_source) return referrerLabel(e.referrer);
  const medium = e.utm_medium && e.utm_medium !== "social" ? ` ${e.utm_medium}` : "";
  return `${e.utm_source}${medium} (tag)`;
}

/** "instagram · bio · daily20": the full tag, for the tagged-links list. */
function tagLabel(e: Event) {
  if (!e.utm_source) return null;
  return [e.utm_source, e.utm_medium, e.utm_campaign].filter(Boolean).join(" · ");
}

/** Where a search was typed, for the list of searches that found nothing. */
const SEARCH_BOX: Record<string, string> = { "/workouts": "Workouts page", "/movements": "Movements page", "/stretches": "Stretches page" };

export type SiteStats = {
  days: number;
  views: number;
  visits: number; // unique visitors per day, added up (the hash changes daily by design)
  today: { views: number; visits: number };
  daily: Day[];
  pages: Count[];
  workouts: Count[];
  referrers: Count[];
  tags: Count[]; // visits that arrived on a UTM-tagged link: source · medium · campaign
  devices: Count[];
  countries: Count[];
  searches: Count[];
  emptySearches: Count[];
  searchCount: number;
  since: string | null; // first event ever recorded, so the page can say how much history exists
  automated: { views: number; today: number }; // page views left out as automated
};

/** Day key in US Eastern time, the site's home time zone. */
function dayKey(iso: string) {
  return new Date(iso).toLocaleDateString("en-CA", { timeZone: "America/New_York" });
}

function top(map: Map<string, number>, n = 10): Count[] {
  return [...map].sort((a, b) => b[1] - a[1]).slice(0, n).map(([label, count]) => ({ label, count }));
}

function bump(map: Map<string, number>, key: string | null | undefined) {
  if (!key) return;
  map.set(key, (map.get(key) ?? 0) + 1);
}

/** Labels for where visitors came from: search engines and social networks by name. */
function referrerLabel(host: string | null) {
  if (!host) return "Direct or app";
  const h = host.replace(/^(m|l|lm|out)\./, "");
  if (/(^|\.)google\./.test(h)) return "Google";
  if (/(^|\.)bing\.com$/.test(h)) return "Bing";
  if (/duckduckgo\.com$/.test(h)) return "DuckDuckGo";
  if (/(facebook|fb)\.com$/.test(h)) return "Facebook";
  if (/instagram\.com$/.test(h)) return "Instagram";
  if (/tiktok\.com$/.test(h)) return "TikTok";
  if (/(youtube\.com|youtu\.be)$/.test(h)) return "YouTube";
  if (/pinterest\./.test(h)) return "Pinterest";
  if (/(t\.co|x\.com|twitter\.com)$/.test(h)) return "X";
  if (/reddit\.com$/.test(h)) return "Reddit";
  if (/bsky\.app$/.test(h)) return "Bluesky";
  if (/threads\.(net|com)$/.test(h)) return "Threads";
  return h;
}

/** withBots: count automated traffic too, so Rob can see whether it is growing (Dec 7). */
export async function loadSiteStats(supabase: SupabaseClient, days = 30, withBots = false): Promise<SiteStats> {
  const since = new Date(Date.now() - days * 86400000).toISOString();
  // Pages of 1,000 (the API's limit per request). The first page, the row count and the first
  // event ever load together, then every other page loads at once, so the admin dashboard waits
  // for two trips to the database instead of one per 1,000 events (Rob, Dec 13 2026: admin lagged).
  const pageAt = async (from: number) => {
    const { data, error } = await readEvents(supabase, (q) =>
      q.in("host", LIVE_HOSTS).gte("at", since).order("at", { ascending: true }).range(from, from + 999),
    );
    if (error) throw new Error(`Could not load site metrics: ${error.message}`);
    return (data ?? []) as Event[];
  };
  const [page0, counted, { data: first }] = await Promise.all([
    pageAt(0),
    supabase.from("site_events").select("id", { count: "exact", head: true }).in("host", LIVE_HOSTS).gte("at", since),
    supabase.from("site_events").select("at").in("host", LIVE_HOSTS).order("at").limit(1).maybeSingle(),
  ]);
  const rows: Event[] = [...page0];
  if (page0.length === 1000) {
    if (counted.count != null) {
      const starts: number[] = [];
      for (let from = 1000; from < counted.count; from += 1000) starts.push(from);
      for (const page of await Promise.all(starts.map(pageAt))) rows.push(...page);
    }
    // No count, or events arrived while loading: carry on a page at a time until a short page.
    for (let from = rows.length; rows.length % 1000 === 0; from += 1000) {
      const page = await pageAt(from);
      rows.push(...page);
      if (page.length < 1000) break;
    }
  }

  const bots = oneHitBots(rows);
  const todayKey = dayKey(new Date().toISOString());
  const perDay = new Map<string, { views: number; visitors: Set<string>; automated: number }>();
  for (let i = days - 1; i >= 0; i--) perDay.set(dayKey(new Date(Date.now() - i * 86400000).toISOString()), { views: 0, visitors: new Set(), automated: 0 });

  const pages = new Map<string, number>();
  const workouts = new Map<string, number>();
  const referrers = new Map<string, number>();
  const tags = new Map<string, number>();
  const devices = new Map<string, number>();
  const countries = new Map<string, number>();
  const searches = new Map<string, number>();
  const empty = new Map<string, number>();
  const firstSeenToday = new Set<string>(); // count each visitor's referrer once per day
  let views = 0;
  let searchCount = 0;
  const auto = { views: 0, today: 0 };

  for (const e of rows) {
    const d = dayKey(e.at);
    if (isAutomated(e, bots)) {
      auto.views++;
      if (d === todayKey) auto.today++;
      const s = perDay.get(d);
      if (s) s.automated++;
      if (!withBots) continue;
    }
    if (e.kind === "search") {
      searchCount++;
      bump(searches, e.query);
      // Which box it was typed in: the Workouts search only looks through workouts.
      if (e.results === 0 && e.query) bump(empty, `${e.query} · ${SEARCH_BOX[e.path] ?? "site search"}`);
      continue;
    }
    views++;
    const slot = perDay.get(d);
    if (slot) {
      slot.views++;
      if (e.visitor) slot.visitors.add(e.visitor);
    }
    const path = e.path.replace(/\.html$/, "").replace(/\/$/, "") || "/";
    bump(pages, path);
    const w = path.match(/^\/workouts?\/([^/]+)$/);
    if (w) bump(workouts, w[1]);
    const key = `${d}|${e.visitor ?? e.at}`;
    if (!firstSeenToday.has(key)) {
      firstSeenToday.add(key);
      bump(referrers, sourceLabel(e));
      bump(tags, tagLabel(e));
      bump(devices, e.device ?? "unknown");
      bump(countries, e.country ?? "Unknown");
    }
  }

  const daily = [...perDay].map(([day, v]) => ({ day, views: v.views, visitors: v.visitors.size, automated: v.automated }));
  const t = perDay.get(todayKey);
  return {
    days,
    views,
    visits: daily.reduce((n, d) => n + d.visitors, 0),
    today: { views: t?.views ?? 0, visits: t?.visitors.size ?? 0 },
    daily,
    pages: top(pages),
    workouts: top(workouts),
    referrers: top(referrers, 8),
    tags: top(tags, 10),
    devices: top(devices, 3),
    countries: top(countries, 8),
    searches: top(searches),
    emptySearches: top(empty),
    searchCount,
    since: first?.at ?? null,
    automated: auto,
  };
}

export type Journey = {
  visitor: string;
  first: string; // ISO time of the first page view
  referrer: string;
  country: string;
  device: string;
  pages: { at: string; path: string }[];
  /** Flagged as automated (only listed when bots are included). */
  bot?: boolean;
};

export type DayDetail = {
  day: string;
  views: number;
  visitors: number;
  hourly: number[]; // page views per hour, US Eastern
  pages: Count[];
  referrers: Count[];
  tags: Count[];
  countries: Count[];
  devices: Count[];
  searches: Count[];
  journeys: Journey[];
  automated: number; // page views left out as automated
};

function hourKey(iso: string) {
  return Number(new Date(iso).toLocaleString("en-US", { timeZone: "America/New_York", hour: "numeric", hourCycle: "h23" })) % 24;
}

/** Everything recorded on one day (US Eastern), for the dashboard's day view. */
export async function loadDayDetail(supabase: SupabaseClient, day: string, withBots = false): Promise<DayDetail> {
  // Fetch a window wide enough to cover the Eastern day, then keep only that day.
  const from = new Date(new Date(`${day}T00:00:00Z`).getTime() - 86400000).toISOString();
  const to = new Date(new Date(`${day}T00:00:00Z`).getTime() + 2 * 86400000).toISOString();
  const rows: Event[] = [];
  for (let start = 0; ; start += 1000) {
    const { data, error } = await readEvents(supabase, (q) =>
      q.in("host", LIVE_HOSTS).gte("at", from).lt("at", to).order("at", { ascending: true }).range(start, start + 999),
    );
    if (error) throw new Error(`Could not load site metrics: ${error.message}`);
    const page = (data ?? []) as Event[];
    rows.push(...page);
    if (page.length < 1000) break;
  }

  const hourly = Array.from({ length: 24 }, () => 0);
  const pages = new Map<string, number>();
  const referrers = new Map<string, number>();
  const tags = new Map<string, number>();
  const countries = new Map<string, number>();
  const devices = new Map<string, number>();
  const searches = new Map<string, number>();
  const journeys = new Map<string, Journey>();
  let views = 0;
  let auto = 0;
  const bots = oneHitBots(rows);

  for (const e of rows) {
    if (dayKey(e.at) !== day) continue;
    if (isAutomated(e, bots)) {
      auto++;
      if (!withBots) continue;
    }
    if (e.kind === "search") {
      bump(searches, e.query);
      continue;
    }
    views++;
    hourly[hourKey(e.at)]++;
    const path = e.path.replace(/\.html$/, "").replace(/\/$/, "") || "/";
    bump(pages, path);
    const id = e.visitor ?? e.at;
    let j = journeys.get(id);
    if (!j) {
      const tag = tagLabel(e);
      j = { visitor: id, first: e.at, referrer: tag ? `${tag} (tag)` : referrerLabel(e.referrer), country: e.country ?? "Unknown", device: e.device ?? "unknown", pages: [], bot: isAutomated(e, bots) };
      journeys.set(id, j);
      bump(referrers, sourceLabel(e));
      bump(tags, tag);
      bump(countries, j.country);
      bump(devices, j.device);
    }
    j.pages.push({ at: e.at, path });
  }

  return {
    day,
    views,
    visitors: journeys.size,
    hourly,
    pages: top(pages, 15),
    referrers: top(referrers, 10),
    tags: top(tags, 10),
    countries: top(countries, 10),
    devices: top(devices, 3),
    searches: top(searches, 15),
    journeys: [...journeys.values()].sort((a, b) => a.first.localeCompare(b.first)),
    automated: auto,
  };
}
