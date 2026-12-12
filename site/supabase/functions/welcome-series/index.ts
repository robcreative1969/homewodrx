// ============================================================================
// HOMEWODRX — Welcome emails for new accounts (Rob's go, Dec 11 2026)
//
// Three short emails in a member's first week:
//   day0  right after signup: welcome, today's Daily 20, where things are.
//   day3  only if they haven't logged a workout yet: an easy first 20 minutes.
//   day7  a first-week recap, plus the monthly challenge if one is running.
// Plus one optional "catchup" email for members who joined before this existed.
// Only an admin can send it, from the admin call below; it is never automatic.
//
// Rules:
//   - Anyone who has turned off "HomeWODRx news" (profiles.notifications.product = false)
//     gets none of them. A new account has it unset, so they do get them.
//   - Only accounts with a confirmed email address.
//   - Each email goes once: welcome_emails has one row per member and step, written
//     before sending, so two runs at once can't send it twice.
//   - Members who joined before the switch-on are marked "existing" by the migration,
//     so they never get the new-account emails.
//
// Scheduled by pg_cron every 10 minutes (see web/supabase/migrations/20261212_welcome_emails.sql).
//
// Secrets (already set for the Daily 20 email):
//   RESEND_API_KEY, DIGEST_CRON_SECRET (checked on the cron call), DIGEST_UNSUB_SECRET.
//
// Endpoints:
//   POST /  (header x-cron-secret)          — send whatever is due
//   POST /  (Authorization: a signed-in admin's token)
//        { "preview": "day0"|"day3"|"day7"|"catchup" }  → { subject, html }, nothing sent
//        { "test": "day0"|... }                          → one copy to that admin only
//        { "catchup": "send" }                          → the catch-up email to existing members
//   GET or POST /?action=unsub&uid=<uuid>&token=<hmac>  — turns off HomeWODRx news
// ============================================================================

import { createClient } from "npm:@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY  = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const RESEND_KEY   = Deno.env.get("RESEND_API_KEY") ?? "";
const CRON_SECRET  = Deno.env.get("DIGEST_CRON_SECRET") ?? "";
const UNSUB_SECRET = Deno.env.get("DIGEST_UNSUB_SECRET") ?? "";

const FROM    = "HomeWODRx <noreply@homewodrx.com>";
const BASE    = "https://homewodrx.com";
const FN_BASE = `${SUPABASE_URL}/functions/v1/welcome-series`;
const HEADER_IMG = `${BASE}/brand/email-header.png`;
const TAGLINE = "The training platform for functional fitness athletes, at the box, the health club, or at home.";
const DAY = 86400000;

// Monthly challenges, first day of each month as YYYY-MM. Keep in step with
// web/src/lib/challenges.ts (CHALLENGES). The day-7 email only mentions a challenge
// that is running that month.
const CHALLENGE_MONTHS: Record<string, string> = { "2026-12": "The December Challenge" };

// Links carry UTM tags so the site's analytics can tell welcome-email visits apart.
const utm = (path: string, step: string) =>
  `${BASE}${path}${path.includes("?") ? "&" : "?"}utm_source=email&utm_medium=welcome&utm_campaign=${step}`;

const sb = createClient(SUPABASE_URL, SERVICE_KEY);

type Step = "day0" | "day3" | "day7" | "catchup";
const STEPS: Step[] = ["day0", "day3", "day7", "catchup"];
// deno-lint-ignore no-explicit-any
type Any = any;

const esc = (s: unknown) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const todayEastern = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" });
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { "Content-Type": "application/json" } });

async function hmacHex(value: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(UNSUB_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
const unsubUrl = async (uid: string) => `${FN_BASE}?action=unsub&uid=${encodeURIComponent(uid)}&token=${await hmacHex(`welcome:${uid}`)}`;

// ───────────────────────────────────────────────────────────────────────────
// WHAT EACH EMAIL NEEDS
// ───────────────────────────────────────────────────────────────────────────

/** Today's Daily 20 from the site, so the email always matches homewodrx.com. Null if unreachable. */
async function daily20(): Promise<Any | null> {
  try {
    const res = await fetch(`${BASE}/api/daily-20?date=${todayEastern()}`, { signal: AbortSignal.timeout(10000) });
    if (!res.ok) return null;
    const j = await res.json();
    return j?.daily20?.rows?.length ? j.daily20 : null;
  } catch { return null; }
}

type Recap = { workouts: number; days: number; challenge: { title: string; count: number } | null };

/** A member's first week, and this month's challenge count. Their own rows only, never shown to anyone else. */
async function recap(uid: string, joined: string): Promise<Recap> {
  const today = todayEastern();
  const month = today.slice(0, 7);
  const since = joined.slice(0, 10) < `${month}-01` ? joined.slice(0, 10) : `${month}-01`;
  const { data } = await sb.from("results").select("date,source,daily20_date").eq("user_id", uid).gte("date", since);
  const rows = (data ?? []) as { date: string; source: string; daily20_date: string | null }[];
  const week = rows.filter((r) => r.date >= joined.slice(0, 10));
  let challenge: Recap["challenge"] = null;
  if (CHALLENGE_MONTHS[month]) {
    // Same counting as the site: every workout in the month, each Daily 20 once.
    const seen = new Set<string>();
    let count = 0;
    for (const r of rows) {
      if (r.date.slice(0, 7) !== month) continue;
      if (r.source === "daily20" && r.daily20_date) {
        if (seen.has(r.daily20_date)) continue;
        seen.add(r.daily20_date);
      }
      count++;
    }
    challenge = { title: CHALLENGE_MONTHS[month], count };
  }
  return { workouts: week.length, days: new Set(week.map((r) => r.date)).size, challenge };
}

async function hasLogged(uid: string): Promise<boolean> {
  const { count } = await sb.from("results").select("id", { count: "exact", head: true }).eq("user_id", uid);
  return (count ?? 0) > 0;
}

// ───────────────────────────────────────────────────────────────────────────
// EMAIL HTML (same look as the Daily 20 email)
// ───────────────────────────────────────────────────────────────────────────

const P = (html: string) => `<p class="text-body" style="margin:0 0 14px;font-size:15px;color:#444444;line-height:1.7;">${html}</p>`;
const link = (href: string, text: string) => `<a href="${href}" style="color:#C41212;font-weight:700;text-decoration:none;">${esc(text)}</a>`;
const button = (href: string, text: string) => `
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 20px;"><tr><td style="background-color:#C41212;border-radius:10px;">
    <a href="${href}" style="display:inline-block;padding:15px 36px;font-size:16px;font-weight:800;color:#ffffff;text-decoration:none;border-radius:10px;">${esc(text)}</a>
  </td></tr></table>`;

/** A bordered list: [label, value] rows, like the movement table in the Daily 20 email. */
function table(rows: [string, string][]): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="mv-table" style="border:1px solid #e5e5e5;border-radius:10px;overflow:hidden;margin:0 0 16px;">
    ${rows.map(([a, b], i) => `<tr class="${i ? "mv-row" : ""}">
      <td class="mv-name" style="padding:11px 14px;border-top:${i ? "1px solid #eeeeee" : "none"};font-size:14px;font-weight:700;color:#1a1a1a;">${a}</td>
      <td align="right" class="mv-reps" style="padding:11px 14px;border-top:${i ? "1px solid #eeeeee" : "none"};font-size:14px;color:#C41212;font-weight:800;white-space:nowrap;">${b}</td>
    </tr>`).join("")}
  </table>`;
}

/** Three short "where things are" lines. */
function guide(step: string): string {
  const item = (path: string, name: string, text: string) =>
    `<tr><td style="padding:0 0 10px;font-size:14px;line-height:1.6;" class="text-body">${link(utm(path, step), name)}<span class="text-body" style="color:#444444;"> ${esc(text)}</span></td></tr>`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 8px;">
    ${item("/history", "History.", "Every workout you log, on a calendar.")}
    ${item("/wodbuilder", "WOD Builder.", "A new workout for the time and gear you have.")}
    ${item("/log-workout", "Log your own.", "Did a class, a run or your own session? Log it too.")}
  </table>`;
}

function shell(opts: { title: string; eyebrow: string; preheader: string; body: string; unsub: string }): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light dark">
  <meta name="supported-color-schemes" content="light dark">
  <title>${esc(opts.title)}</title>
  <style>
    :root { color-scheme: light dark; supported-color-schemes: light dark; }
    @media (prefers-color-scheme: dark) {
      .bg-page      { background-color:#161616 !important; }
      .card         { background-color:#222222 !important; border-color:#333333 !important; }
      .text-head    { color:#f5f5f5 !important; }
      .text-body    { color:#c9c9c9 !important; }
      .text-eyebrow { color:#ff5a5a !important; }
      .mv-table     { border-color:#3a3a3a !important; }
      .mv-row td    { border-top-color:#333333 !important; }
      .mv-name      { color:#f0f0f0 !important; }
      .mv-reps      { color:#ff5a5a !important; }
      .divider      { border-top-color:#333333 !important; }
      .text-strong  { color:#f5f5f5 !important; }
    }
  </style>
</head>
<body class="bg-page" style="margin:0;padding:0;background-color:#f3f3f3;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;">
  <span style="display:none;font-size:1px;color:#f3f3f3;max-height:0;max-width:0;opacity:0;overflow:hidden;">${esc(opts.preheader)}</span>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="bg-page" style="background-color:#f3f3f3;">
    <tr><td align="center" style="padding:40px 16px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="card" style="max-width:560px;background-color:#ffffff;border-radius:16px;border:1px solid #e5e5e5;overflow:hidden;">
        <tr><td style="padding:0;line-height:0;font-size:0;">
          <a href="${BASE}" style="text-decoration:none;"><img src="${HEADER_IMG}" alt="HomeWODRx" width="560" style="display:block;width:100%;max-width:560px;height:auto;border:0;"/></a>
        </td></tr>
        <tr><td style="padding:28px 40px 12px;">
          <p class="text-eyebrow" style="margin:0 0 4px;font-size:12px;font-weight:800;letter-spacing:1.5px;text-transform:uppercase;color:#C41212;">${esc(opts.eyebrow)}</p>
          <h1 class="text-head" style="margin:0 0 14px;font-size:26px;font-weight:800;color:#1a1a1a;line-height:1.2;letter-spacing:-0.3px;">${esc(opts.title)}</h1>
          ${opts.body}
        </td></tr>
        <tr><td style="padding:0 40px;"><div class="divider" style="border-top:1px solid #e5e5e5;"></div></td></tr>
        <tr><td align="center" style="padding:20px 40px 30px;">
          <p style="margin:0 0 6px;font-size:11px;color:#999999;line-height:1.6;">You're getting this because you made a free HomeWODRx account.</p>
          <p style="margin:0;font-size:11px;color:#999999;">
            <a href="${opts.unsub}" style="color:#888888;">Turn off HomeWODRx news emails</a> &nbsp;·&nbsp;
            <a href="${BASE}/me" style="color:#888888;">Choose your emails</a>
          </p>
        </td></tr>
      </table>
      <p style="margin:18px 0 0;font-size:11px;color:#aaaaaa;line-height:1.6;">${TAGLINE}<br>© ${new Date().getFullYear()} HomeWODRx · <a href="${BASE}" style="color:#aaaaaa;">homewodrx.com</a></p>
    </td></tr>
  </table>
</body>
</html>`;
}

type Built = { subject: string; html: string };
type Person = { uid: string; first: string | null; joined: string };

const hello = (first: string | null) => (first ? `Hi ${esc(first)},` : "Hi,");

async function buildDay0(p: Person, unsub: string): Promise<Built> {
  const wod = await daily20();
  const wodBlock = wod
    ? `${P(`Today's workout is <strong class="text-strong" style="color:#1a1a1a;">${esc(wod.title)}</strong>. ${esc(wod.description ?? "")}`)}
       ${table((wod.rows ?? []).map((r: Any) => [esc(r.movement), esc(r.reps)]))}`
    : P("There's a new 20-minute workout every day, free, with a timer and a way to log your score.");
  const body = `
    ${P(`${hello(p.first)} welcome to HomeWODRx. Your account is free, and it keeps every workout you log in one place.`)}
    ${P("The easiest place to start is the Daily 20: one 20-minute workout a day, the same for everyone, with a built-in timer.")}
    ${wodBlock}
    ${button(utm("/daily-wod", "day0"), "Start Today's Workout")}
    ${P("When you're done, tap Log it on the workout page and it goes into your History.")}
    ${guide("day0")}`;
  return {
    subject: "Welcome to HomeWODRx: today's workout is ready",
    html: shell({ title: "Welcome to HomeWODRx", eyebrow: "Your free account", preheader: "Your first workout is one tap away.", body, unsub }),
  };
}

async function buildDay3(p: Person, unsub: string): Promise<Built> {
  // An easy bodyweight AMRAP: no gear, scales to anyone, and a clean first score to beat later.
  const body = `
    ${P(`${hello(p.first)} if you haven't had time for a workout yet, here's an easy one to start with. No equipment, and you set the pace.`)}
    ${P(`<strong class="text-strong" style="color:#1a1a1a;">20-minute AMRAP</strong>: as many rounds as you can in 20 minutes.`)}
    ${table([["Push-Ups", "5"], ["Sit-Ups", "10"], ["Air Squats", "15"]])}
    ${P(`<strong class="text-strong" style="color:#1a1a1a;">Make it easier:</strong> do push-ups with your hands on a bench, a counter or your knees. Squat to a chair if full squats are hard on your knees. Rest whenever you need to.`)}
    ${P(`<strong class="text-strong" style="color:#1a1a1a;">Your score</strong> is the rounds you finish. Log it, and next time you'll have a number to beat.`)}
    ${button(utm("/timer/go?mode=amrap&min=20", "day3"), "Start a 20-Minute Timer")}
    ${P(`Then ${link(utm("/log-workout", "day3"), "log it")}. Prefer something different? ${link(utm("/daily-wod", "day3"), "Today's Daily 20")} is ready too.`)}`;
  return {
    subject: "Your first 20 minutes",
    html: shell({ title: "Your first 20 minutes", eyebrow: "An easy start", preheader: "No equipment, three movements, 20 minutes.", body, unsub }),
  };
}

async function buildDay7(p: Person, unsub: string, r: Recap): Promise<Built> {
  const n = r.workouts;
  const lead = n > 0
    ? `${hello(p.first)} that's your first week on HomeWODRx. You logged ${n} workout${n === 1 ? "" : "s"} on ${r.days} day${r.days === 1 ? "" : "s"}.`
    : `${hello(p.first)} it's been a week since you joined. Your first workout is still waiting, and it only takes 20 minutes.`;
  const challenge = r.challenge
    ? `${P(`<strong class="text-strong" style="color:#1a1a1a;">${esc(r.challenge.title)}:</strong> do 20 workouts this month. Every workout you log counts, and there are badges at 10, 20 and 30.${r.challenge.count > 0 ? ` You're at ${r.challenge.count} so far.` : ""}`)}
       ${P(link(utm("/challenge", "day7"), "See the challenge →"))}`
    : "";
  const body = `
    ${P(lead)}
    ${n > 0 ? P(`Every one is in your ${link(utm("/history", "day7"), "History")}, on a calendar.`) : ""}
    ${button(utm("/daily-wod", "day7"), "Today's Daily 20")}
    ${challenge}
    ${P(`Short on time or gear? The ${link(utm("/wodbuilder", "day7"), "WOD Builder")} makes a workout for the minutes and equipment you have.`)}`;
  return {
    subject: n > 0 ? "Your first week on HomeWODRx" : "Today's workout is waiting",
    html: shell({ title: n > 0 ? "Your first week" : "Today's workout is waiting", eyebrow: "Week one", preheader: n > 0 ? `${n} workout${n === 1 ? "" : "s"} logged in your first week.` : "20 minutes, any time today.", body, unsub }),
  };
}

/** For members who joined before welcome emails existed: one short note on where things are. */
async function buildCatchup(p: Person, unsub: string, r: Recap): Promise<Built> {
  const challenge = r.challenge
    ? P(`<strong class="text-strong" style="color:#1a1a1a;">${esc(r.challenge.title)}:</strong> do 20 workouts this month, and every workout you log counts. ${r.challenge.count > 0 ? `You're at ${r.challenge.count}. ` : ""}${link(utm("/challenge", "catchup"), "See the challenge →")}`)
    : "";
  const body = `
    ${P(`${hello(p.first)} thanks for being one of the first people with a HomeWODRx account. We never sent you a proper welcome, so here's a quick look at what's there.`)}
    ${guide("catchup")}
    ${challenge}
    ${button(utm("/daily-wod", "catchup"), "Today's Daily 20")}`;
  return {
    subject: "A quick tour of your HomeWODRx account",
    html: shell({ title: "Thanks for joining early", eyebrow: "Your free account", preheader: "Where your workouts, history and the builder are.", body, unsub }),
  };
}

async function build(step: Step, p: Person): Promise<Built> {
  const unsub = await unsubUrl(p.uid);
  if (step === "day0") return buildDay0(p, unsub);
  if (step === "day3") return buildDay3(p, unsub);
  const r = await recap(p.uid, p.joined);
  return step === "day7" ? buildDay7(p, unsub, r) : buildCatchup(p, unsub, r);
}

// ───────────────────────────────────────────────────────────────────────────
// SENDING
// ───────────────────────────────────────────────────────────────────────────

async function send(to: string, b: Built, unsub: string | null): Promise<string | null> {
  if (!RESEND_KEY) return "RESEND_API_KEY not configured";
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "Authorization": `Bearer ${RESEND_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: FROM, to: [to], subject: b.subject, html: b.html,
      ...(unsub ? { headers: { "List-Unsubscribe": `<${unsub}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } } : {}),
    }),
  });
  return res.ok ? null : `Resend ${res.status}: ${(await res.text()).slice(0, 200)}`;
}

/** Claim a step for a member. False if it's already claimed (sent, skipped or in progress). */
async function claim(uid: string, step: Step, status = "sending"): Promise<boolean> {
  const { error } = await sb.from("welcome_emails").insert({ user_id: uid, step, status });
  return !error;
}
const mark = (uid: string, step: Step, status: string, note?: string) =>
  sb.from("welcome_emails").update({ status, note: note ?? null, sent_at: status === "sent" ? new Date().toISOString() : null }).eq("user_id", uid).eq("step", step);

type Member = { id: string; first_name: string | null; created_at: string; notifications: Record<string, boolean> | null };

async function emailFor(uid: string): Promise<string | null> {
  const { data } = await sb.auth.admin.getUserById(uid);
  const u = data?.user;
  return u?.email && u.email_confirmed_at ? u.email : null;
}

async function sendOne(m: Member, step: Step, email: string, log: string[]) {
  if (!(await claim(m.id, step))) return;
  const p: Person = { uid: m.id, first: m.first_name, joined: m.created_at };
  const b = await build(step, p);
  const err = await send(email, b, await unsubUrl(m.id));
  await mark(m.id, step, err ? "failed" : "sent", err ?? undefined);
  log.push(`${step} ${m.id.slice(0, 8)}: ${err ?? "sent"}`);
  await new Promise((r) => setTimeout(r, 600)); // Resend rate limit
}

/** The cron run: whatever is due for accounts made in the last 12 days. */
async function runDue(): Promise<Response> {
  const since = new Date(Date.now() - 12 * DAY).toISOString();
  const { data, error } = await sb.from("profiles").select("id,first_name,created_at,notifications").gte("created_at", since);
  if (error) return json({ error: error.message }, 500);
  const members = (data ?? []) as Member[];
  const { data: done } = await sb.from("welcome_emails").select("user_id,step").in("user_id", members.map((m) => m.id));
  const has = new Set((done ?? []).map((d: Any) => `${d.user_id}:${d.step}`));
  const log: string[] = [];
  for (const m of members) {
    if (m.notifications?.product === false) continue;
    const age = Date.now() - new Date(m.created_at).getTime();
    const due: Step | null =
      age < 2 * DAY && !has.has(`${m.id}:day0`) ? "day0"
      : age >= 3 * DAY && age < 6 * DAY && !has.has(`${m.id}:day3`) ? "day3"
      : age >= 7 * DAY && age < 10 * DAY && !has.has(`${m.id}:day7`) ? "day7"
      : null;
    if (!due) continue;
    const email = await emailFor(m.id);
    if (!email) continue; // not confirmed yet; try again next run while it's still in the window
    if (due === "day3" && (await hasLogged(m.id))) {
      await claim(m.id, "day3", "skipped"); // already training: no nudge needed
      continue;
    }
    try { await sendOne(m, due, email, log); } catch (e) { log.push(`${due} ${m.id.slice(0, 8)}: ${(e as Error).message}`); }
  }
  return json({ checked: members.length, log });
}

/** Admin only, by hand: the catch-up email to members marked "existing". */
async function runCatchup(): Promise<Response> {
  const { data } = await sb.from("welcome_emails").select("user_id").eq("step", "day0").eq("status", "existing");
  const ids = (data ?? []).map((d: Any) => d.user_id as string);
  if (!ids.length) return json({ sent: 0, log: ["no existing members to send to"] });
  const { data: ms } = await sb.from("profiles").select("id,first_name,created_at,notifications").in("id", ids);
  const log: string[] = [];
  for (const m of (ms ?? []) as Member[]) {
    if (m.notifications?.product === false) continue;
    const email = await emailFor(m.id);
    if (!email) continue;
    try { await sendOne(m, "catchup", email, log); } catch (e) { log.push(`catchup ${m.id.slice(0, 8)}: ${(e as Error).message}`); }
  }
  return json({ log });
}

async function adminUser(req: Request): Promise<{ id: string; email: string; first: string | null; joined: string } | null> {
  const jwt = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!jwt) return null;
  const { data: { user } } = await sb.auth.getUser(jwt);
  if (!user?.email) return null;
  const { data } = await sb.from("profiles").select("is_admin,first_name,created_at").eq("id", user.id).maybeSingle();
  return data?.is_admin === true ? { id: user.id, email: user.email, first: data.first_name ?? null, joined: data.created_at } : null;
}

async function handleAdmin(req: Request, me: { id: string; email: string; first: string | null; joined: string }): Promise<Response> {
  let body: Any = {};
  try { body = await req.json(); } catch { /* empty */ }
  if (body.catchup === "send") return await runCatchup();
  const step = (body.preview ?? body.test) as Step;
  if (!STEPS.includes(step)) return json({ error: "say which email: day0, day3, day7 or catchup" }, 400);
  // Built for the admin's own account, so day 7 shows their own numbers.
  const b = await build(step, { uid: me.id, first: me.first, joined: me.joined });
  if (body.preview) return json(b);
  const err = await send(me.email, { ...b, subject: `[Test] ${b.subject}` }, null);
  return err ? json({ error: err }, 502) : json({ sent: me.email });
}

async function handleUnsubscribe(url: URL): Promise<Response> {
  const uid = url.searchParams.get("uid") ?? "";
  const token = url.searchParams.get("token") ?? "";
  const ok = !!(UNSUB_SECRET && uid && token) && token === (await hmacHex(`welcome:${uid}`));
  let body: string;
  if (!ok) {
    body = "<h1>That link didn't work</h1><p>Email hello@homewodrx.com and we'll turn these emails off for you.</p>";
  } else {
    const { data } = await sb.from("profiles").select("notifications").eq("id", uid).maybeSingle();
    await sb.from("profiles").update({ notifications: { ...((data as Any)?.notifications ?? {}), product: false } }).eq("id", uid);
    body = `<h1>Done</h1><p>You won't get HomeWODRx news emails anymore. You can change this any time on <a href="${BASE}/me">your account page</a>.</p>`;
  }
  return new Response(
    `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>HomeWODRx</title></head>
     <body style="font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;background:#f3f3f3;margin:0;padding:60px 16px;text-align:center;">
     <div style="max-width:480px;margin:0 auto;background:#fff;border:1px solid #e5e5e5;border-radius:16px;overflow:hidden;">
     <img src="${HEADER_IMG}" alt="HomeWODRx" width="480" style="display:block;width:100%;height:auto;border:0;"/><div style="padding:32px;">${body}</div></div></body></html>`,
    { status: ok ? 200 : 400, headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
}

Deno.serve(async (req: Request) => {
  try {
    const url = new URL(req.url);
    if ((req.method === "GET" || req.method === "POST") && url.searchParams.get("action") === "unsub") return await handleUnsubscribe(url);
    if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
    if (CRON_SECRET && req.headers.get("x-cron-secret") === CRON_SECRET) return await runDue();
    const me = await adminUser(req);
    if (me) return await handleAdmin(req, me);
    return json({ error: "unauthorized" }, 401);
  } catch (e) {
    return json({ error: (e as Error).message }, 500);
  }
});
