import { listPosts } from "@/lib/blog";

export const dynamic = "force-dynamic";

/**
 * The newest published blog posts as JSON, so the blog email (send-broadcast) sends the
 * same posts the site shows, from files or Admin > Blog alike (Rob, Dec 18 2026).
 * Public data only: what /blog already lists.
 */
export async function GET() {
  const posts = (await listPosts()).slice(0, 10).map((p) => ({
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
    categoryLabel: p.categoryLabel,
    readTime: p.readTime,
    date: p.date,
  }));
  return Response.json({ posts }, { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } });
}
