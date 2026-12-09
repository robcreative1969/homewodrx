import "server-only";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { cache } from "react";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { supabaseAnonKey, supabaseUrl } from "@/lib/supabase/env";
import { todayEastern } from "@/lib/daily";

export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  description: string;
  category: string;
  categoryLabel: string;
  date: string; // YYYY-MM-DD
  readTime: string;
  tags: string[];
  toc: { id: string; title: string }[];
  bodyHtml: string;
  /** Waiting for Rob's OK: hidden on the live site. */
  draft?: boolean;
  /** "file" = only in web/content/blog; "db" = saved in Admin > Blog (the blog_posts table). */
  source?: "file" | "db";
  updatedAt?: string | null;
};

/** Cache tag on public blog reads. Saving in Admin > Blog clears it. */
export const BLOG_TAG = "blog";

// Vercel sets VERCEL_ENV to "production" for the live site (homewodrx.com) at build and run time.
const LIVE = process.env.VERCEL_ENV === "production";

const DIR = join(process.cwd(), "content", "blog");

export type BlogRow = {
  slug: string; title: string; excerpt: string; description: string; category: string; category_label: string;
  date: string; read_time: string; tags: string[] | null; toc: { id: string; title: string }[] | null; body_html: string;
  status: "draft" | "published"; updated_at?: string | null;
};
const COLUMNS = "slug,title,excerpt,description,category,category_label,date,read_time,tags,toc,body_html,status,updated_at";

function fromRow(r: BlogRow): BlogPost {
  return {
    slug: r.slug, title: r.title, excerpt: r.excerpt, description: r.description, category: r.category, categoryLabel: r.category_label,
    date: r.date, readTime: r.read_time, tags: r.tags ?? [], toc: r.toc ?? [], bodyHtml: r.body_html,
    draft: r.status !== "published", source: "db", updatedAt: r.updated_at ?? null,
  };
}

/** Posts kept as files (imported from the old site, plus the weekly drafts). */
const filePosts = cache((): BlogPost[] =>
  readdirSync(DIR)
    .filter((f) => f.endsWith(".json"))
    .map((f) => ({ ...(JSON.parse(readFileSync(join(DIR, f), "utf8")) as BlogPost), source: "file" as const })),
);

/** Anonymous reads, cached up to an hour (Admin > Blog clears the cache on save). */
function blogClient() {
  return createClient(supabaseUrl(), supabaseAnonKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => fetch(input, { ...init, next: { revalidate: 3600, tags: [BLOG_TAG] } } as RequestInit) },
  });
}

/** Rows from the table, or null if it can't be read (then the site uses the files alone). */
async function rows(client: SupabaseClient): Promise<BlogPost[] | null> {
  const { data, error } = await client.from("blog_posts").select(COLUMNS);
  if (error) return null;
  return ((data ?? []) as BlogRow[]).map(fromRow);
}

/**
 * The blog's five categories, biggest first, which is also the order that fits two rows of
 * buttons on a phone (Rob, Dec 8 2026: eight
 * categories, four with one or two posts, filled four rows of buttons on a phone).
 */
export const BLOG_CATEGORIES = [
  { value: "training", label: "Training" },
  { value: "equipment", label: "Equipment" },
  { value: "mindset", label: "Mindset" },
  { value: "recovery", label: "Recovery & Mobility" },
  { value: "wod-guides", label: "WOD Guides" },
] as const;

/** Old categories and where they went. Old ?category= links forward with this too. */
export const MERGED_CATEGORIES: Record<string, string> = { programming: "training", mobility: "recovery", health: "recovery" };

/** A post's category as one of the five, whatever it was saved as. */
function withCategory(p: BlogPost): BlogPost {
  const value = MERGED_CATEGORIES[p.category] ?? p.category;
  const known = BLOG_CATEGORIES.find((c) => c.value === value);
  return known ? { ...p, category: known.value, categoryLabel: known.label } : p;
}

function merge(files: BlogPost[], db: BlogPost[]) {
  const bySlug = new Map(files.map((p) => [p.slug, withCategory(p)]));
  for (const p of db) bySlug.set(p.slug, withCategory(p));
  return [...bySlug.values()].sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
}

/**
 * Public posts, newest first. A saved row replaces the file with the same slug; a row moved
 * back to draft or scheduled for later hides its file too. File drafts still show on the
 * preview site, as before.
 * If the database is down, the files alone keep the blog up.
 */
export const listPosts = cache(async (): Promise<BlogPost[]> => {
  const client = blogClient();
  const [db, hidden] = await Promise.all([rows(client), client.rpc("blog_draft_slugs")]);
  const drafts = new Set(((hidden.data ?? []) as string[]).filter((s) => typeof s === "string"));
  const files = filePosts().filter((p) => !drafts.has(p.slug));
  // Posts scheduled for a later day stay hidden until that day (New York time).
  const today = todayEastern();
  return merge(files, db ?? []).filter((p) => !(p.draft && (LIVE || p.source === "db")) && p.date <= today);
});

export async function getPost(slug: string) {
  return (await listPosts()).find((p) => p.slug === slug) ?? null;
}

/**
 * Every post for the admin, drafts included, read with the admin's own session.
 * `dbOk` is false when the table is missing or unreachable.
 */
export async function adminListPosts(client: SupabaseClient): Promise<{ posts: BlogPost[]; dbOk: boolean }> {
  const db = await rows(client);
  return { posts: merge(filePosts(), db ?? []), dbOk: db !== null };
}

/** The categories posts use, for the admin's category picker. */
export function blogCategories(posts: BlogPost[]) {
  // The five, plus any other a post already uses (so an odd one still saves).
  const out: { value: string; label: string }[] = BLOG_CATEGORIES.map((c) => ({ ...c }));
  for (const p of posts) if (!out.some((c) => c.value === p.category)) out.push({ value: p.category, label: p.categoryLabel });
  return out;
}

export function formatDate(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Up to three other posts, same category first. */
export async function relatedPosts(post: BlogPost) {
  const others = (await listPosts()).filter((p) => p.slug !== post.slug);
  return [
    ...others.filter((p) => p.category === post.category),
    ...others.filter((p) => p.category !== post.category),
  ].slice(0, 3);
}
