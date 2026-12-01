import type { Metadata } from "next";
import Link from "next/link";
import { AdminNav } from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/admin";
import { adminListPosts, formatDate, type BlogPost } from "@/lib/blog";
import { todayEastern } from "@/lib/daily";

export const metadata: Metadata = { title: "Blog" };
export const dynamic = "force-dynamic";

const box = "flex flex-col gap-1 rounded-2xl border border-line bg-surface p-4";

function Row({ p, upcoming = false }: { p: BlogPost; upcoming?: boolean }) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-divider py-3 first:border-t-0">
      <span className="flex min-w-0 flex-col">
        <Link href={`/admin/blog/${p.slug}`} className="font-semibold text-ink">{p.title}</Link>
        <span className="text-[13px] text-ink-2">
          {p.categoryLabel} · {formatDate(p.date)}
          {p.updatedAt ? ` · edited ${new Date(p.updatedAt).toLocaleDateString("en-US", { timeZone: "America/New_York", month: "short", day: "numeric" })}` : ""}
        </span>
      </span>
      <span className="flex items-center gap-3 text-sm font-semibold">
        <Link href={`/admin/blog/${p.slug}`}>Edit</Link>
        {p.draft || upcoming ? <Link href={`/admin/blog/${p.slug}/preview`}>Preview</Link> : <a href={`/blog/${p.slug}`} target="_blank" rel="noopener">View on site</a>}
      </span>
    </li>
  );
}

export default async function AdminBlogPage() {
  const { supabase } = await requireAdmin();
  const { posts, dbOk } = await adminListPosts(supabase);
  const today = todayEastern();
  const waiting = posts.filter((p) => p.draft);
  const scheduled = posts.filter((p) => !p.draft && p.date > today).reverse();
  const published = posts.filter((p) => !p.draft && p.date <= today);

  return (
    <>
      <AdminNav current="/admin/blog" />
      <h1 className="m-0 text-[30px] font-extrabold tracking-tight">Blog</h1>
      {dbOk ? null : (
        <p role="status" className="m-0 text-sm font-semibold text-accent-text">
          You can read posts here, but saving needs the database update first (2026-12-01_blog_posts.sql).
        </p>
      )}

      <section className={box} aria-labelledby="waiting">
        <h2 id="waiting" className="m-0 text-lg font-bold">Waiting for review ({waiting.length})</h2>
        {waiting.length ? (
          <ul className="m-0 list-none p-0">{waiting.map((p) => <Row key={p.slug} p={p} />)}</ul>
        ) : (
          <p className="m-0 text-sm text-ink-3">Nothing waiting. New weekly drafts show up here.</p>
        )}
      </section>

      {scheduled.length ? (
        <section className={box} aria-labelledby="scheduled">
          <h2 id="scheduled" className="m-0 text-lg font-bold">Scheduled ({scheduled.length})</h2>
          <p className="m-0 text-[13px] text-ink-2">Each goes on the blog by itself on its date, within an hour after midnight (New York time).</p>
          <ul className="m-0 list-none p-0">{scheduled.map((p) => <Row key={p.slug} p={p} upcoming />)}</ul>
        </section>
      ) : null}

      <section className={box} aria-labelledby="published">
        <h2 id="published" className="m-0 text-lg font-bold">Published ({published.length})</h2>
        <ul className="m-0 list-none p-0">{published.map((p) => <Row key={p.slug} p={p} />)}</ul>
      </section>
    </>
  );
}
