import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminNav } from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/admin";
import { adminListPosts, blogCategories } from "@/lib/blog";
import { BlogEditor } from "./BlogEditor";

export const metadata: Metadata = { title: "Edit post" };
export const dynamic = "force-dynamic";

export default async function EditPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { supabase } = await requireAdmin();
  const { posts, dbOk } = await adminListPosts(supabase);
  const post = posts.find((p) => p.slug === slug);
  if (!post) notFound();

  return (
    <>
      <AdminNav current="/admin/blog" />
      <div className="flex flex-col gap-1">
        <Link href="/admin/blog" className="text-sm font-semibold text-ink-2 no-underline">‹ Blog</Link>
        <h1 className="m-0 text-[30px] leading-tight font-extrabold tracking-tight">{post.title}</h1>
      </div>
      {dbOk ? null : (
        <p role="status" className="m-0 text-sm font-semibold text-accent-text">Saving needs the database update first (2026-12-01_blog_posts.sql).</p>
      )}
      <BlogEditor
        key={`${post.slug}-${post.updatedAt ?? ""}`}
        slug={post.slug}
        initial={{
          title: post.title,
          excerpt: post.excerpt,
          description: post.description,
          category: post.category,
          date: post.date,
          tags: post.tags.join(", "),
          bodyHtml: post.bodyHtml,
        }}
        published={!post.draft}
        categories={blogCategories(posts)}
      />
    </>
  );
}
