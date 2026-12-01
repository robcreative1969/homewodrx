"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { BLOG_TAG, adminListPosts, blogCategories, type BlogRow } from "@/lib/blog";
import { cleanBody, readTime, withContents } from "@/lib/blogEdit";
import { todayEastern } from "@/lib/daily";

function niceDate(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric", timeZone: "UTC" });
}

export type Done = { ok: boolean; message: string; status?: "draft" | "published"; date?: string } | null;

export type PostInput = {
  title: string;
  excerpt: string;
  description: string;
  category: string;
  date: string;
  tags: string;
  bodyHtml: string;
};

const NEEDS_DB = "Saving needs the database update first (2026-12-01_blog_posts.sql).";

/**
 * Saves a post from Admin > Blog. "publish" puts it on the blog with the date in the form
 * (the editor fills in today unless Rob picked a date); a future date schedules it, and it
 * appears on its own that day. "draft" takes it off the blog (or out of the schedule),
 * "save" keeps it as it is. The database's admin rules check again that the caller is an admin.
 */
export async function saveBlogPost(slug: string, input: PostInput, intent: "save" | "publish" | "draft"): Promise<Done> {
  const { supabase, user } = await requireAdmin();
  if (!["save", "publish", "draft"].includes(intent)) return { ok: false, message: "Unknown action." };

  const { posts, dbOk } = await adminListPosts(supabase);
  if (!dbOk) return { ok: false, message: NEEDS_DB };
  const current = posts.find((p) => p.slug === String(slug));
  if (!current) return { ok: false, message: "That post doesn't exist." };

  const title = String(input.title ?? "").trim();
  const excerpt = String(input.excerpt ?? "").trim();
  const description = String(input.description ?? "").trim() || excerpt;
  const category = blogCategories(posts).find((c) => c.value === String(input.category));
  const tags = String(input.tags ?? "").split(",").map((t) => t.trim()).filter(Boolean);
  const date = String(input.date ?? "");

  if (!title || title.length > 200) return { ok: false, message: "The title needs 1–200 characters." };
  if (excerpt.length > 600 || description.length > 600) return { ok: false, message: "Keep the summary and search description under 600 characters." };
  if (!category) return { ok: false, message: "Pick a category." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) return { ok: false, message: "The date isn't valid." };
  if (tags.length > 12 || tags.some((t) => t.length > 40)) return { ok: false, message: "Use up to 12 tags, each under 40 characters." };

  const { body, toc } = withContents(cleanBody(String(input.bodyHtml ?? "")));
  if (!body) return { ok: false, message: "The post is empty." };
  if (body.length > 200000) return { ok: false, message: "The post is too long to save." };

  const wasPublished = !current.draft;
  const status = intent === "publish" ? "published" : intent === "draft" ? "draft" : wasPublished ? "published" : "draft";
  const later = status === "published" && date > todayEastern();
  const wasLive = wasPublished && current.date <= todayEastern();

  const row: BlogRow & { updated_by: string } = {
    slug: current.slug, title, excerpt, description, category: category.value, category_label: category.label,
    date, read_time: readTime(body), tags, toc, body_html: body, status, updated_at: new Date().toISOString(), updated_by: user.id,
  };
  const { data, error } = await supabase.from("blog_posts").upsert(row, { onConflict: "slug" }).select("slug");
  if (error) return { ok: false, message: error.code === "42P01" ? NEEDS_DB : `Not saved: ${error.message}` };
  if (!data?.length) return { ok: false, message: "Not saved: the database didn't accept the change (check you're logged in as an admin)." };

  updateTag(BLOG_TAG);
  for (const p of ["/blog", `/blog/${current.slug}`, "/", "/search", "/sitemap.xml", "/admin/blog", `/admin/blog/${current.slug}`]) revalidatePath(p);

  const day = niceDate(date);
  const message =
    later ? `Scheduled. It goes on the blog by itself on ${day} (within an hour after midnight). Send its email from Admin > Email that day.${wasLive ? " It's off the blog until then." : ""}`
    : intent === "publish" && !wasPublished ? "Published. It's on the blog now. Send its email from Admin > Email when you're ready."
    : intent === "draft" && wasPublished ? (wasLive ? "Moved back to draft. It's off the blog now." : "Unscheduled. It's a draft again.")
    : status === "published" ? "Saved. The blog shows the new version now."
    : "Saved. It's still a draft, not on the blog.";
  return { ok: true, message, status, date };
}
