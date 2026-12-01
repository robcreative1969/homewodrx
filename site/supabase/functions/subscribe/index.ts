// ============================================================================
// HOMEWODRX — Email sign-up (Daily 20 email and blog)
// The only way onto email_subscribers: the public can no longer insert directly.
//
// Checks, in order:
//   1. A Cloudflare Turnstile token (the same human check as login), verified with
//      Cloudflare using the TURNSTILE_SECRET_KEY secret.
//   2. A sensible email address, and not Gmail's "dot trick" (bots scatter dots
//      through random letters to make endless "different" addresses).
//   3. Already on the list counts as success, without saying so (no list probing).
//
// One row per address, with a switch per email: daily (The Daily 20), blog, news.
// Signing up again from another box turns that email on for the same row.
//
// Also the email preferences for people without an account (the page at
// homewodrx.com/email-preferences, reached from the link in every email they get).
// Those calls carry a signed link token instead of the human check:
//   POST { action: "get", sid, token }                       → { email, daily, blog, news }
//   POST { action: "set", sid, token, daily, blog, news }     → all off removes the address
//   POST ?action=unsub&list=daily|blog|news&sid=&token=       → mail app one-click unsubscribe
// token = HMAC-SHA256(DIGEST_UNSUB_SECRET, "sub:" + id), the same one the email functions sign.
//
// Secrets (Dashboard → Edge Functions → Secrets): TURNSTILE_SECRET_KEY, DIGEST_UNSUB_SECRET
// POST { email, source: "homepage_digest" | "blog", captchaToken }
// Needs the migration 2026-11-30_email_preferences.sql. New addresses ping the signup-alert function.
// ============================================================================

import { createClient } from "npm:@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const TURNSTILE_SECRET = Deno.env.get("TURNSTILE_SECRET_KEY") ?? "";
const UNSUB_SECRET = Deno.env.get("DIGEST_UNSUB_SECRET") ?? "";
const SOURCES = new Set(["homepage_digest", "blog"]);
const LISTS = ["daily", "blog", "news"] as const;
const ORIGINS = new Set(["https://homewodrx.com", "https://www.homewodrx.com", "https://homewodrx-next.vercel.app"]);

const sb = createClient(SUPABASE_URL, SERVICE_KEY);

function cors(req: Request) {
  const origin = req.headers.get("origin") ?? "";
  return {
    "Access-Control-Allow-Origin": ORIGINS.has(origin) || /^http:\/\/localhost:\d+$/.test(origin) ? origin : "https://homewodrx.com",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, authorization, apikey, x-client-info",
    Vary: "Origin",
  };
}

function reply(req: Request, body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...cors(req) } });
}

function looksFake(email: string) {
  const [local, domain] = email.split("@");
  if (domain === "gmail.com" || domain === "googlemail.com") {
    const dots = (local.match(/\./g) ?? []).length;
    if (dots >= 2) return true;
  }
  return false;
}

async function hmacHex(value: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(UNSUB_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function validLink(sid: string, token: string) {
  return !!(UNSUB_SECRET && sid && token) && token === (await hmacHex(`sub:${sid}`));
}

type Prefs = { daily: boolean; blog: boolean; news: boolean };

/** Save the switches; with every email off, the address is removed from the list. */
async function savePrefs(sid: string, prefs: Prefs) {
  if (!prefs.daily && !prefs.blog && !prefs.news) return sb.from("email_subscribers").delete().eq("id", sid);
  return sb.from("email_subscribers").update(prefs).eq("id", sid);
}

async function preferences(req: Request, body: Record<string, unknown>) {
  const sid = String(body.sid ?? "");
  const token = String(body.token ?? "");
  if (!(await validLink(sid, token))) return reply(req, { error: "This link didn't work. Use the link in your latest email, or email hello@homewodrx.com." }, 400);
  const { data, error } = await sb.from("email_subscribers").select("email,daily,blog,news").eq("id", sid).maybeSingle();
  if (error) return reply(req, { error: "Something went wrong. Please try again." }, 500);
  if (body.action === "get") return reply(req, data ? { ...data, found: true } : { found: false });
  if (!data) return reply(req, { found: false });
  const prefs: Prefs = { daily: body.daily === true, blog: body.blog === true, news: body.news === true };
  const { error: e } = await savePrefs(sid, prefs);
  if (e) return reply(req, { error: "Something went wrong. Please try again." }, 500);
  return reply(req, { ok: true, ...prefs });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(req) });
  if (req.method !== "POST") return reply(req, { error: "Method not allowed" }, 405);

  // Mail app one-click unsubscribe (List-Unsubscribe-Post): turns off just that email.
  const url = new URL(req.url);
  if (url.searchParams.get("action") === "unsub") {
    const sid = url.searchParams.get("sid") ?? "";
    const list = url.searchParams.get("list") ?? "";
    if (!(await validLink(sid, url.searchParams.get("token") ?? "")) || !(LISTS as readonly string[]).includes(list)) return reply(req, { error: "Invalid link" }, 400);
    const { data } = await sb.from("email_subscribers").select("daily,blog,news").eq("id", sid).maybeSingle();
    if (data) await savePrefs(sid, { ...(data as Prefs), [list]: false });
    return reply(req, { ok: true });
  }

  const body = (await req.json().catch(() => ({}))) as { email?: string; source?: string; captchaToken?: string; action?: string };
  if (body.action === "get" || body.action === "set") return preferences(req, body);
  const email = String(body.email ?? "").trim().toLowerCase().slice(0, 254);
  const source = SOURCES.has(String(body.source)) ? String(body.source) : "homepage_digest";
  const token = String(body.captchaToken ?? "");

  if (!TURNSTILE_SECRET) return reply(req, { error: "Sign-up is temporarily unavailable." }, 503);
  if (!token) return reply(req, { error: "Please complete the human check." }, 400);

  const form = new FormData();
  form.append("secret", TURNSTILE_SECRET);
  form.append("response", token);
  const ip = req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0];
  if (ip) form.append("remoteip", ip);
  const check = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form })
    .then((r) => r.json())
    .catch(() => ({ success: false }));
  if (!check.success) {
    // e.g. "invalid-input-secret" means the TURNSTILE_SECRET_KEY secret is wrong.
    console.log("turnstile rejected", JSON.stringify(check["error-codes"] ?? []));
    return reply(req, { error: "The human check didn't pass. Please try again." }, 400);
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return reply(req, { error: "Enter a valid email address." }, 400);
  // Fake-looking addresses get the same "you're in" answer, so bots learn nothing; nothing is saved.
  if (looksFake(email)) return reply(req, { ok: true });

  // One row per address: turn this email on for an existing row, or add a new one.
  const list = source === "blog" ? "blog" : "daily";
  const { data: existing } = await sb.from("email_subscribers").select("id").ilike("email", email.replace(/[\\%_]/g, "\\$&")).maybeSingle();
  if (existing) {
    const { error } = await sb.from("email_subscribers").update({ [list]: true }).eq("id", existing.id);
    if (error) return reply(req, { error: "Something went wrong. Please try again." }, 500);
    return reply(req, { ok: true });
  }
  const { data: added, error } = await sb.from("email_subscribers").insert({ email, source, [list]: true }).select("id").maybeSingle();
  if (error && error.code !== "23505") return reply(req, { error: "Something went wrong. Please try again." }, 500);
  // Tell the admins about a new address (signup-alert function). Never holds up or fails the sign-up.
  if (added?.id) {
    await fetch(`${SUPABASE_URL}/functions/v1/signup-alert`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "subscriber", id: added.id }),
      signal: AbortSignal.timeout(4000),
    }).catch(() => {});
  }
  return reply(req, { ok: true });
});
