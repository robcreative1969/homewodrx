"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { getPost } from "@/lib/blog";
import { supabaseAnonKey, supabaseUrl } from "@/lib/supabase/env";

export type SendState = { ok: boolean; message: string } | null;

function esc(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** Plain text with blank lines between paragraphs → simple email HTML. */
function paragraphs(text: string) {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${esc(p).replace(/\n/g, "<br>")}</p>`)
    .join("\n");
}

/**
 * Sends a broadcast through the send-broadcast Edge Function, signed in as this admin
 * (the function checks the admin flag on the session; no shared password needed).
 */
export async function sendBroadcast(_prev: SendState, form: FormData): Promise<SendState> {
  const { supabase, user } = await requireAdmin();
  const mode = String(form.get("mode") ?? "test");
  const type = String(form.get("type") ?? "");
  if (mode === "all" && form.get("confirm") !== "on") return { ok: false, message: "Tick the confirmation box before sending to everyone." };

  let payload: Record<string, string | null>;
  if (type === "blog") {
    const post = await getPost(String(form.get("post") ?? ""));
    if (!post) return { ok: false, message: "Pick a blog post." };
    payload = {
      type: "blog",
      post_title: post.title,
      post_url: `https://homewodrx.com/blog/${post.slug}`,
      post_excerpt: String(form.get("excerpt") ?? "").trim() || post.excerpt,
      post_category: post.categoryLabel,
      reading_time: post.readTime,
    };
  } else if (type === "announcement") {
    const subject = String(form.get("subject") ?? "").trim();
    const headline = String(form.get("headline") ?? "").trim();
    const body = String(form.get("body") ?? "").trim();
    if (!subject || !headline || !body) return { ok: false, message: "Subject, headline and message are all needed." };
    const ctaUrl = String(form.get("cta_url") ?? "").trim();
    if (ctaUrl && !/^https:\/\//.test(ctaUrl)) return { ok: false, message: "The button link needs to start with https://" };
    payload = {
      type: "announcement",
      subject,
      eyebrow: String(form.get("eyebrow") ?? "").trim() || "What's New",
      headline,
      body_html: paragraphs(body),
      preview_text: body.replace(/\s+/g, " ").slice(0, 140),
      cta_label: String(form.get("cta_label") ?? "").trim() || null,
      cta_url: ctaUrl || null,
    };
  } else {
    return { ok: false, message: "Pick a type of email." };
  }
  if (mode === "test") payload.test_email = user.email ?? null;

  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return { ok: false, message: "Your login expired. Log in again." };
  const res = await fetch(`${supabaseUrl()}/functions/v1/send-broadcast`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: supabaseAnonKey(), Authorization: `Bearer ${session.access_token}` },
    body: JSON.stringify(payload),
  });
  const json = (await res.json().catch(() => ({}))) as { error?: string; sent?: number; total?: number; message?: string };
  if (!res.ok) return { ok: false, message: `Not sent: ${json.error ?? `error ${res.status}`}` };
  if (mode === "test") return { ok: true, message: `Test sent to ${user.email}. Check your inbox before sending to everyone.` };
  return { ok: true, message: json.message ?? `Sent to ${json.sent ?? 0} of ${json.total ?? 0} opted-in members.` };
}

export type DailyView = { date: string; as: "member" | "subscriber" };
export type DailyPreview = { ok: true; subject: string; html: string } | { ok: false; message: string };

/** Calls the daily-wod-digest function as this admin: preview returns the email, test sends one copy to this admin. */
async function callDaily(view: DailyView, mode: "preview" | "test") {
  const { supabase } = await requireAdmin();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return { error: "Your login expired. Log in again." } as Record<string, string>;
  const res = await fetch(`${supabaseUrl()}/functions/v1/daily-wod-digest`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: supabaseAnonKey(), Authorization: `Bearer ${session.access_token}` },
    body: JSON.stringify({ [mode]: true, date: /^\d{4}-\d{2}-\d{2}$/.test(view.date) ? view.date : undefined, test_as: view.as === "subscriber" ? "subscriber" : undefined }),
    cache: "no-store",
  });
  const json = (await res.json().catch(() => ({}))) as Record<string, string>;
  if (!res.ok) return { error: json.error === "unauthorized" ? "The Daily 20 function needs its update before this works." : json.error ?? `error ${res.status}` };
  return json;
}

export async function previewDaily(view: DailyView): Promise<DailyPreview> {
  const j = await callDaily(view, "preview");
  if (j.error || !j.html) return { ok: false, message: j.error ?? "No email came back." };
  return { ok: true, subject: j.subject, html: j.html };
}

export async function testDaily(view: DailyView): Promise<SendState> {
  const j = await callDaily(view, "test");
  if (j.error) return { ok: false, message: `Not sent: ${j.error}` };
  return { ok: true, message: `Test sent to ${j.sent}.` };
}

export type Lists = { daily: boolean; blog: boolean; news: boolean };

/**
 * Change which emails one address gets. Sign-up box entries are updated (or removed when
 * everything is off); a member's account email settings are switched to match. The account stays.
 */
export async function savePerson(email: string, lists: Lists, where: { account: boolean; box: boolean }): Promise<SendState> {
  const { supabase } = await requireAdmin();
  const e = String(email).trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+$/.test(e)) return { ok: false, message: "That address doesn't look right." };
  const l = { daily: lists.daily === true, blog: lists.blog === true, news: lists.news === true };
  const none = !l.daily && !l.blog && !l.news;
  const match = e.replace(/[\\%_]/g, "\\$&");
  const needsUpdate = "The database needs its update first (2026-12-01_admin_edit_email_list.sql).";

  if (where.box) {
    const q = none
      ? supabase.from("email_subscribers").delete().ilike("email", match).select("id")
      : supabase.from("email_subscribers").update(l).ilike("email", match).select("id");
    const { data, error } = await q;
    if (error) return { ok: false, message: `Not saved: ${error.message}` };
    if (!data?.length) return { ok: false, message: needsUpdate };
  }
  if (where.account) {
    const { data, error } = await supabase.rpc("admin_set_member_emails", { p_email: e, p_daily: l.daily, p_blog: l.blog, p_news: l.news });
    if (error) return { ok: false, message: error.code === "PGRST202" ? needsUpdate : `Not saved: ${error.message}` };
    if (data !== true) return { ok: false, message: "Couldn't find that member's account." };
  }
  revalidatePath("/admin/email");
  return { ok: true, message: none ? `${e} won't get any emails now.` : `Saved for ${e}.` };
}
