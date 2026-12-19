// ============================================================================
// HOMEWODRX — Broadcast Email Sender
// Called from admin.html Broadcast tab.
//
// Secrets required (Dashboard → Edge Functions → Secrets):
//   RESEND_API_KEY          — Resend API key
//   BROADCAST_ADMIN_SECRET  — shared secret checked on every POST request
//   BROADCAST_UNSUB_SECRET  — HMAC secret for unsubscribe tokens (same as DIGEST_UNSUB_SECRET is fine)
//
// Endpoints:
//   POST /  (header x-broadcast-secret: <BROADCAST_ADMIN_SECRET>)
//   Body: { type: "blog" | "announcement", test_email?: string, ...fields }
//
//   Blog fields:    post_title, post_url, post_excerpt, post_category, reading_time
//   Announce fields: subject, eyebrow, headline, body_html, preview_text, cta_label?, cta_url?
//
//   GET or POST /?action=unsub&uid=<uuid>&token=<hmac>        — member: blog + news off
//
//   POST /  (header x-cron-secret: <DIGEST_CRON_SECRET>)          — automatic blog emails
//   Runs Tuesday mornings (pg_cron, see web/supabase/migrations/20261218_blog_emails.sql). Sends
//   the oldest published post on homewodrx.com that hasn't gone out yet, one per run, to
//   everyone with blog emails on. blog_emails records each post once, before sending, so a
//   post never goes twice. Posts dated before BLOG_AUTO_FROM are never sent automatically.
//
// Sign-ups (email_subscribers) get blog emails if blog is on and announcements if
// news is on. An address that is also a member getting this email gets it once. Their footer links to homewodrx.com/email-preferences;
// their one-click unsubscribe goes to the subscribe function. Sign-up links are signed
// with DIGEST_UNSUB_SECRET, like the subscribe function checks.
// ============================================================================

import { createClient } from "npm:@supabase/supabase-js@2";

const SUPABASE_URL  = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY   = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const RESEND_KEY    = Deno.env.get("RESEND_API_KEY") ?? "";
const ADMIN_SECRET  = Deno.env.get("BROADCAST_ADMIN_SECRET") ?? "";
const UNSUB_SECRET  = Deno.env.get("BROADCAST_UNSUB_SECRET") ?? Deno.env.get("DIGEST_UNSUB_SECRET") ?? "";

const FROM    = "HomeWODRx <noreply@homewodrx.com>";
const BASE    = "https://homewodrx.com";
const FN_BASE = `${SUPABASE_URL}/functions/v1/send-broadcast`;
// White logo baked onto a dark band: Gmail's dark mode flips background colours but not images.
const HEADER_IMG = `${BASE}/brand/email-header.png`;
const TAGLINE = "The training platform for functional fitness athletes, at the box, the health club, or at home.";

const CRON_SECRET   = Deno.env.get("DIGEST_CRON_SECRET") ?? "";
// Automatic blog emails start with the Dec 14 2026 post (Rob, Dec 18). Older posts never go out.
const BLOG_AUTO_FROM = "2026-12-14";

const sb = createClient(SUPABASE_URL, SERVICE_KEY);

// ── Helpers ──────────────────────────────────────────────────────────────────

async function hmac(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, "0")).join("");
}

async function unsubUrl(uid: string): Promise<string> {
  const token = await hmac(UNSUB_SECRET, uid);
  return `${FN_BASE}?action=unsub&uid=${uid}&token=${token}`;
}

const SUB_SECRET = Deno.env.get("DIGEST_UNSUB_SECRET") ?? "";

/** Links for a sign-up: the preferences page (footer) and the one-click unsubscribe for this email. */
async function signupLinks(sid: string, list: "blog" | "news") {
  const q = `sid=${encodeURIComponent(sid)}&token=${await hmac(SUB_SECRET, `sub:${sid}`)}`;
  return { prefs: `${BASE}/email-preferences?${q}`, oneClick: `${SUPABASE_URL}/functions/v1/subscribe?action=unsub&list=${list}&${q}` };
}

const CORS = {
  "Access-Control-Allow-Origin":  "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, x-broadcast-secret, authorization, apikey",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...CORS },
  });
}

function html(body: string, status = 200) {
  return new Response(body, { status, headers: { "Content-Type": "text/html", ...CORS } });
}

// ── Unsubscribe handler ───────────────────────────────────────────────────────

async function handleUnsub(uid: string, token: string): Promise<Response> {
  const expected = await hmac(UNSUB_SECRET, uid);
  if (token !== expected) return html(unsubPage("That link didn't work", "This unsubscribe link is invalid or has expired. Email hello@homewodrx.com and we'll take you off the list."), 400);

  const { data: prof } = await sb.from("profiles").select("notifications").eq("id", uid).single();
  const notif = (prof?.notifications as Record<string, boolean>) || {};
  notif.blog    = false;
  notif.product = false;
  await sb.from("profiles").update({ notifications: notif }).eq("id", uid);

  return html(unsubPage("You're unsubscribed", "You won't get HomeWODRx blog or news emails anymore. Account emails, like login codes, still arrive."));
}

function unsubPage(title: string, text: string): string {
  return `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} · HomeWODRx</title></head>
<body style="font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;background:#f3f3f3;margin:0;padding:60px 16px;text-align:center;color:#1a1a1a;">
<div style="max-width:480px;margin:0 auto;background:#fff;border:1px solid #e5e5e5;border-radius:16px;overflow:hidden;">
<img src="${HEADER_IMG}" alt="HomeWODRx" width="480" style="display:block;width:100%;height:auto;border:0;"/>
<div style="padding:32px;"><h1 style="font-size:1.6rem;margin:0 0 12px;">${title}</h1><p style="color:#555;line-height:1.6;margin:0 0 16px;">${text}</p>
<p style="margin:0;"><a href="${BASE}" style="color:#C41212;">Back to HomeWODRx</a></p></div></div></body></html>`;
}

// ── Email builders ────────────────────────────────────────────────────────────

// Links back to the site say which email they came from, so the admin dashboard can count visits
// from each one (Rob, Dec 17 2026). The email is named, never the person. The email-preferences
// and unsubscribe links stay as they are, and a link that already has a tag keeps it.
function tagLinks(emailHtml: string, source: string, campaign: string): string {
  const name = campaign.toLowerCase().replace(/[^a-z0-9._-]+/g, "-").slice(0, 40);
  const tags = `utm_source=${source}&amp;utm_medium=email&amp;utm_campaign=${name}`;
  return emailHtml.replace(/href="(https:\/\/(?:www\.)?homewodrx\.com(?:[/?][^"#]*)?)(#[^"]*)?"/g, (all, url: string, hash = "") =>
    /utm_|\/email-preferences|unsubscribe/i.test(url) ? all : `href="${url}${url.includes("?") ? "&amp;" : "?"}${tags}${hash}"`);
}

function blogEmail(fields: Record<string, string>, unsubLink: string, linkLabel = "Unsubscribe"): { subject: string; html: string } {
  const { post_title, post_url, post_excerpt, post_category, reading_time } = fields;
  const previewText = post_excerpt.slice(0, 140);

  const subject = `New on the blog: ${post_title}`;
  const emailHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>${subject}</title>
<meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark">
<style>
:root{color-scheme:light dark;supported-color-schemes:light dark}
@media(prefers-color-scheme:dark){
  [style*="background-color:#f3f3f3"]{background-color:#161616!important}
  [style*="background-color:#ffffff"]{background-color:#222222!important}
  [style*="background-color:#f8f8f8"]{background-color:#1e1e1e!important}
  [style*="background-color:#fdf8f0"]{background-color:#261e10!important}
  [style*="border:1px solid #e5e5e5"]{border-color:#333333!important}
  [style*="border-top:1px solid #e5e5e5"]{border-top-color:#333333!important}
  [style*="color:#1a1a1a"]{color:#f5f5f5!important}
  [style*="color:#444444"]{color:#c9c9c9!important}
  [style*="color:#666666"]{color:#a8a8a8!important}
  [style*="color:#999999"]{color:#8a8a8a!important}
  [style*="color:#C41212"]{color:#ff5a5a!important}
}
</style>
</head>
<body style="margin:0;padding:0;background-color:#f3f3f3;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;">
<span style="display:none;font-size:1px;color:#f3f3f3;max-height:0;max-width:0;opacity:0;overflow:hidden;">${previewText}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f3f3f3;min-height:100vh;">
<tr><td align="center" style="padding:40px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background-color:#ffffff;border-radius:16px;border:1px solid #e5e5e5;overflow:hidden;">
  <tr><td style="padding:0;line-height:0;font-size:0;">
    <a href="${BASE}" style="text-decoration:none;"><img src="${HEADER_IMG}" alt="HomeWODRx" width="560" style="display:block;width:100%;max-width:560px;height:auto;border:0;"/></a>
  </td></tr>
  <tr><td style="padding:28px 40px 6px;">
    <p style="margin:0;font-size:11px;font-weight:700;color:#C41212;text-transform:uppercase;letter-spacing:1.2px;">New on the Blog</p>
  </td></tr>
  <tr><td style="padding:0 40px 16px;">
    <h1 style="margin:0 0 14px;font-size:24px;font-weight:800;color:#1a1a1a;line-height:1.25;letter-spacing:-0.3px;">${post_title}</h1>
    <p style="margin:0;font-size:15px;color:#444444;line-height:1.7;">${post_excerpt}</p>
  </td></tr>
  <tr><td style="padding:0 40px 28px;">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0">
    <tr><td style="background-color:#fdf8f0;border-radius:6px;padding:6px 12px;">
      <span style="font-size:12px;font-weight:600;color:#C41212;">${post_category}</span>
      <span style="font-size:12px;color:#999999;margin:0 6px;">·</span>
      <span style="font-size:12px;color:#666666;">${reading_time}</span>
    </td></tr></table>
  </td></tr>
  <tr><td align="left" style="padding:0 40px 36px;">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0">
    <tr><td style="background-color:#C41212;border-radius:10px;">
      <a href="${post_url}" style="display:inline-block;padding:14px 36px;font-size:15px;font-weight:800;color:#ffffff;text-decoration:none;letter-spacing:0.3px;border-radius:10px;">Read the Article →</a>
    </td></tr></table>
  </td></tr>
  <tr><td style="background-color:#f8f8f8;padding:22px 40px;border-top:1px solid #e5e5e5;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
    <tr>
      <td><p style="margin:0 0 2px;font-size:13px;font-weight:700;color:#1a1a1a;">HomeWODRx</p>
          <p style="margin:0;font-size:12px;color:#666666;line-height:1.6;">${TAGLINE}<br><a href="${BASE}" style="color:#C41212;text-decoration:none;">homewodrx.com</a></p></td>
      <td align="right" valign="top"><p style="margin:0;font-size:11px;color:#999999;line-height:1.8;text-align:right;">You signed up for blog emails.<br><a href="${unsubLink}" style="color:#999999;text-decoration:underline;">${linkLabel}</a></p></td>
    </tr></table>
  </td></tr>
</table>
</td></tr></table>
</body></html>`;

  // Named by the article: blog-email clicks on /blog/why-short-wods-work show as "why-short-wods-work".
  const slug = post_url.split(/[?#]/)[0].split("/").filter(Boolean).pop() ?? "blog";
  return { subject, html: tagLinks(emailHtml, "blog", slug) };
}

function announcementEmail(fields: Record<string, string>, unsubLink: string, linkLabel = "Unsubscribe"): { subject: string; html: string } {
  const { subject, eyebrow, headline, body_html, preview_text, cta_label, cta_url } = fields;

  const ctaBlock = cta_url ? `
  <tr><td align="left" style="padding:0 40px 36px;">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0">
    <tr><td style="background-color:#C41212;border-radius:10px;">
      <a href="${cta_url}" style="display:inline-block;padding:14px 36px;font-size:15px;font-weight:800;color:#ffffff;text-decoration:none;letter-spacing:0.3px;border-radius:10px;">${cta_label || "Learn More"}</a>
    </td></tr></table>
  </td></tr>` : "";

  const emailHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>${subject}</title>
<meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark">
<style>
:root{color-scheme:light dark;supported-color-schemes:light dark}
@media(prefers-color-scheme:dark){
  [style*="background-color:#f3f3f3"]{background-color:#161616!important}
  [style*="background-color:#ffffff"]{background-color:#222222!important}
  [style*="background-color:#f8f8f8"]{background-color:#1e1e1e!important}
  [style*="border:1px solid #e5e5e5"]{border-color:#333333!important}
  [style*="border-top:1px solid #e5e5e5"]{border-top-color:#333333!important}
  [style*="color:#1a1a1a"]{color:#f5f5f5!important}
  [style*="color:#444444"]{color:#c9c9c9!important}
  [style*="color:#666666"]{color:#a8a8a8!important}
  [style*="color:#999999"]{color:#8a8a8a!important}
  [style*="color:#C41212"]{color:#ff5a5a!important}
}
</style>
</head>
<body style="margin:0;padding:0;background-color:#f3f3f3;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;">
<span style="display:none;font-size:1px;color:#f3f3f3;max-height:0;max-width:0;opacity:0;overflow:hidden;">${preview_text || headline}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f3f3f3;min-height:100vh;">
<tr><td align="center" style="padding:40px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background-color:#ffffff;border-radius:16px;border:1px solid #e5e5e5;overflow:hidden;">
  <tr><td style="padding:0;line-height:0;font-size:0;">
    <a href="${BASE}" style="text-decoration:none;"><img src="${HEADER_IMG}" alt="HomeWODRx" width="560" style="display:block;width:100%;max-width:560px;height:auto;border:0;"/></a>
  </td></tr>
  <tr><td style="padding:28px 40px 6px;">
    <p style="margin:0;font-size:11px;font-weight:700;color:#C41212;text-transform:uppercase;letter-spacing:1.2px;">${eyebrow}</p>
  </td></tr>
  <tr><td style="padding:0 40px 20px;">
    <h1 style="margin:0 0 16px;font-size:26px;font-weight:800;color:#1a1a1a;line-height:1.2;letter-spacing:-0.3px;">${headline}</h1>
    <div style="font-size:15px;color:#444444;line-height:1.75;">${body_html}</div>
  </td></tr>
  ${ctaBlock}
  <tr><td style="background-color:#f8f8f8;padding:22px 40px;border-top:1px solid #e5e5e5;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
    <tr>
      <td><p style="margin:0 0 2px;font-size:13px;font-weight:700;color:#1a1a1a;">HomeWODRx</p>
          <p style="margin:0;font-size:12px;color:#666666;line-height:1.6;">${TAGLINE}<br><a href="${BASE}" style="color:#C41212;text-decoration:none;">homewodrx.com</a></p></td>
      <td align="right" valign="top"><p style="margin:0;font-size:11px;color:#999999;line-height:1.8;text-align:right;">You signed up for HomeWODRx news.<br><a href="${unsubLink}" style="color:#999999;text-decoration:underline;">${linkLabel}</a></p></td>
    </tr></table>
  </td></tr>
</table>
</td></tr></table>
</body></html>`;

  // Named by the day it goes out (US Eastern).
  const day = new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" });
  return { subject, html: tagLinks(emailHtml, "news", day) };
}

// ── Send via Resend ───────────────────────────────────────────────────────────

async function sendEmail(to: string, subject: string, emailHtml: string, unsubLink?: string): Promise<boolean> {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${RESEND_KEY}` },
    body: JSON.stringify({
      from: FROM, to, subject, html: emailHtml,
      ...(unsubLink ? { headers: { "List-Unsubscribe": `<${unsubLink}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } } : {}),
    }),
  });
  return res.ok;
}

// ── Who may send ─────────────────────────────────────────────────────────────
// Either the shared secret (the old admin page) or a signed-in admin's session (the new
// admin sends its user token; the profile must have is_admin = true).

async function isAdminRequest(req: Request): Promise<boolean> {
  const secret = req.headers.get("x-broadcast-secret") ?? "";
  if (ADMIN_SECRET && secret === ADMIN_SECRET) return true;
  const jwt = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!jwt) return false;
  const { data: { user } } = await sb.auth.getUser(jwt);
  if (!user) return false;
  const { data } = await sb.from("profiles").select("is_admin").eq("id", user.id).single();
  return data?.is_admin === true;
}

// ── Send to everyone who opted in ─────────────────────────────────────────────

type BroadcastResult = { ok?: boolean; sent?: number; total?: number; message?: string; errors?: string[]; error?: string };

async function broadcast(type: "blog" | "announcement", body: Record<string, string>): Promise<BroadcastResult> {
  const notifKey = type === "blog" ? "blog" : "product";

  const { data: profiles, error: dbErr } = await sb
    .from("profiles")
    .select("id, notifications")
    .not("notifications", "is", null);

  if (dbErr) return { error: "DB error: " + dbErr.message };

  const recipients = (profiles ?? []).filter((p: { id: string; notifications: Record<string, boolean> }) => {
    const notif = p.notifications as Record<string, boolean> | null;
    if (!notif) return false;
    if (notifKey === "blog") return notif.blog === true || notif.content === true;
    return notif[notifKey] === true;
  });

  const authRes = await fetch(`${SUPABASE_URL}/auth/v1/admin/users?page=1&per_page=1000`, {
    headers: { "apikey": SERVICE_KEY, "Authorization": `Bearer ${SERVICE_KEY}` },
  });
  const authJson = await authRes.json() as { users?: Array<{ id: string; email: string }> };
  const emailMap = new Map<string, string>(
    (authJson.users ?? []).map((u) => [u.id, u.email])
  );

  let sent = 0;
  const errors: string[] = [];

  const sentTo = new Set<string>();
  for (const profile of recipients) {
    const email = emailMap.get(profile.id);
    if (!email) continue;
    sentTo.add(email.toLowerCase());

    const unsubLink = await unsubUrl(profile.id);
    const { subject, html: emailHtml } = type === "blog"
      ? blogEmail(body, unsubLink)
      : announcementEmail(body, unsubLink);

    const ok = await sendEmail(email, subject, emailHtml, unsubLink);
    if (ok) sent++;
    else errors.push(profile.id);

    await new Promise(r => setTimeout(r, 150));
  }

  // Sign-ups who switched this email on, unless they already got it as a member.
  let signups = 0;
  const list = type === "blog" ? "blog" : "news";
  const { data: subs, error: subErr } = await sb.from("email_subscribers").select("id,email").eq(list, true).limit(5000);
  if (subErr) errors.push(`sign-ups skipped: ${subErr.message}`);
  for (const s of (subs ?? []) as { id: string | number; email: string }[]) {
    const e = s.email.toLowerCase();
    if (sentTo.has(e)) continue;
    sentTo.add(e);
    signups++;
    const links = await signupLinks(String(s.id), list);
    const { subject, html: emailHtml } = type === "blog"
      ? blogEmail(body, links.prefs, "Choose your emails or unsubscribe")
      : announcementEmail(body, links.prefs, "Choose your emails or unsubscribe");
    if (await sendEmail(s.email, subject, emailHtml, links.oneClick)) sent++;
    else errors.push(`signup ${s.id}`);
    await new Promise(r => setTimeout(r, 150));
  }

  if (recipients.length + signups === 0) return { ok: true, sent: 0, total: 0, message: "No opted-in subscribers" };

  return {
    ok: true,
    sent,
    total: recipients.length + signups,
    errors: errors.length > 0 ? errors : undefined,
  };
}

// ── Automatic blog emails ─────────────────────────────────────────────────────

type SitePost = { slug: string; title: string; excerpt: string; categoryLabel: string; readTime: string; date: string };

async function runBlogDue(): Promise<Response> {
  let posts: SitePost[] = [];
  try {
    const res = await fetch(`${BASE}/api/blog-posts`, { signal: AbortSignal.timeout(15000) });
    if (!res.ok) return json({ error: `blog list ${res.status}` }, 502);
    posts = ((await res.json()) as { posts?: SitePost[] }).posts ?? [];
  } catch (e) {
    return json({ error: `blog list: ${(e as Error).message}` }, 502);
  }
  const eligible = posts.filter((p) => p.date >= BLOG_AUTO_FROM).sort((a, b) => a.date.localeCompare(b.date) || a.slug.localeCompare(b.slug));
  if (!eligible.length) return json({ ok: true, sent: 0, message: "no posts to send" });
  const { data: done, error } = await sb.from("blog_emails").select("slug").in("slug", eligible.map((p) => p.slug));
  if (error) return json({ error: error.message }, 500);
  const seen = new Set((done ?? []).map((d: { slug: string }) => d.slug));
  const post = eligible.find((p) => !seen.has(p.slug));
  if (!post) return json({ ok: true, sent: 0, message: "nothing new" });
  // Claim it first: if two runs overlap, only one gets the row.
  const { error: claimErr } = await sb.from("blog_emails").insert({ slug: post.slug, status: "sending" });
  if (claimErr) return json({ ok: true, sent: 0, message: "already claimed" });
  const result = await broadcast("blog", {
    type: "blog",
    post_title: post.title,
    post_url: `${BASE}/blog/${post.slug}`,
    post_excerpt: post.excerpt,
    post_category: post.categoryLabel,
    reading_time: post.readTime,
  });
  await sb.from("blog_emails").update({
    status: result.error ? "failed" : "sent",
    recipients: result.sent ?? 0,
    sent_at: new Date().toISOString(),
    note: result.error ?? (result.errors?.length ? result.errors.join(", ").slice(0, 500) : null),
  }).eq("slug", post.slug);
  return json({ slug: post.slug, ...result });
}

// ── Main handler ──────────────────────────────────────────────────────────────

Deno.serve(async (req: Request) => {
  const url = new URL(req.url);

  // ── CORS preflight ───────────────────────────────────────────────────────
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS });
  }

  // ── Unsubscribe GET ───────────────────────────────────────────────────────
  // GET is the link in the email; POST is the mail app's one-click unsubscribe button.
  if ((req.method === "GET" || req.method === "POST") && url.searchParams.get("action") === "unsub") {
    const uid   = url.searchParams.get("uid") ?? "";
    const token = url.searchParams.get("token") ?? "";
    return handleUnsub(uid, token);
  }

  // ── POST broadcast ────────────────────────────────────────────────────────
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  // ── Automatic blog emails (pg_cron) ───────────────────────────────────────
  if (CRON_SECRET && req.headers.get("x-cron-secret") === CRON_SECRET) return await runBlogDue();

  if (!(await isAdminRequest(req))) {
    return json({ error: "Unauthorized" }, 401);
  }

  const body = await req.json().catch(() => ({})) as Record<string, string>;
  const { type, test_email } = body;

  if (type !== "blog" && type !== "announcement") {
    return json({ error: "type must be 'blog' or 'announcement'" }, 400);
  }

  // ── Test send (single email, no DB query) ─────────────────────────────────
  if (test_email) {
    const unsubLink = await unsubUrl("test-user");
    const { subject, html: emailHtml } = type === "blog"
      ? blogEmail(body, unsubLink)
      : announcementEmail(body, unsubLink);

    const ok = await sendEmail(test_email, `[TEST] ${subject}`, emailHtml);
    return json(ok ? { ok: true, sent: 1 } : { error: "Resend delivery failed" }, ok ? 200 : 500);
  }

  return json(await broadcast(type, body));
});
