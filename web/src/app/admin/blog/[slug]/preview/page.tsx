import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { adminListPosts, formatDate } from "@/lib/blog";
import { postImage } from "@/lib/blogImages";
import { todayEastern } from "@/lib/daily";

export const metadata: Metadata = { title: "Preview post", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/** A draft as readers will see it, for the admin only. */
export default async function PreviewPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { supabase } = await requireAdmin();
  const { posts } = await adminListPosts(supabase);
  const post = posts.find((p) => p.slug === slug);
  if (!post) notFound();
  const cover = postImage(post.slug);

  return (
    <article className="mx-auto flex w-full max-w-3xl flex-col gap-5">
      <p className="m-0 flex flex-wrap items-center gap-3 rounded-xl bg-surface-muted px-3 py-2 text-sm">
        <span className="font-bold">{post.draft ? "Draft preview: not on the blog yet." : post.date > todayEastern() ? `Scheduled for ${formatDate(post.date)}: not on the blog yet.` : "Published version."}</span>
        <Link href={`/admin/blog/${post.slug}`} className="font-semibold">Edit</Link>
        <Link href="/admin/blog" className="font-semibold">All posts</Link>
      </p>
      <header className="flex flex-col gap-2.5">
        <span className="text-[13px] text-ink-2">Blog › {post.categoryLabel}</span>
        <h1 className="m-0 text-[34px] leading-tight font-extrabold tracking-tight">{post.title}</h1>
        <p className="m-0 font-mono text-[13px] text-ink-2">{formatDate(post.date)} · {post.readTime} · by the team at HomeWODRx</p>
      </header>
      {cover ? (
        <div className="relative aspect-video overflow-hidden rounded-2xl bg-surface-muted">
          <Image src={cover.src} alt={cover.alt} fill sizes="(min-width: 800px) 768px, 100vw" className="object-cover" />
        </div>
      ) : null}
      {post.toc.length ? (
        <details className="rounded-2xl border border-line bg-surface px-4 py-3">
          <summary className="cursor-pointer font-semibold">In this article</summary>
          <ol className="m-0 mt-2 flex flex-col gap-1.5 pl-5 text-[15px]">
            {post.toc.map((t) => <li key={t.id}><a href={`#${t.id}`} className="text-ink">{t.title}</a></li>)}
          </ol>
        </details>
      ) : null}
      {/* Rob's own post (files, or cleaned on save in Admin > Blog). */}
      <div className="article-body" dangerouslySetInnerHTML={{ __html: post.bodyHtml }} />
    </article>
  );
}
