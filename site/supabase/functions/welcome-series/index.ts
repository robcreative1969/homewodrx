// ============================================================================
// HOMEWODRX — Welcome emails for new accounts (Rob's go, Dec 11 2026)
//
// Short emails in a member's first week:
//   confirm  a day after signup, only if they never confirmed their email: one reminder
//            to finish signing up (a code from the login page). Sent once, never again.
//   day0  the moment they confirm their email (the database calls us, see below):
//         welcome, today's Daily 20, where things are. The daily run sends it as a
//         fallback if that call ever fails.
//   day3  only if they haven't logged a workout yet: the 12-minute First Workout.
//   day7  a first-week recap and a challenge if one has 10+ days left (or next month's).
//         Nothing logged yet: how to log workouts done anywhere, not a guilt trip.
// Plus one optional "catchup" email for members who joined before this existed.
// Only an admin can send it, from the admin call below; it is never automatic.
//
// Rules:
//   - Anyone who has turned off "HomeWODRx news" (profiles.notifications.product = false)
//     gets none of them. A new account has it unset, so they do get them.
//   - Only accounts with a confirmed email address (except the one confirm reminder).
//   - Each email goes once: welcome_emails has one row per member and step, written
//     before sending, so two runs at once can't send it twice.
//   - Members who joined before the switch-on are marked "existing" by the migration,
//     so they never get the new-account emails.
//
// When things go out (Rob, Dec 20 2026: "not in the middle of night"):
//   - day0 goes right away, when the member confirms their address. They just did
//     something on the site, so they're awake.
//   - Everything else is counted in days since signup and sent by ONE run a day,
//     at 10am Eastern (pg_cron '0 15 * * *', see 20261221_welcome_on_confirm.sql).
//     Was every 10 minutes, then hourly; once a day is far less database work.
//   - day3 and day7 never go out within 20 hours of day0, so a late confirmer
//     doesn't get two emails on the same day.
//
// Secrets (already set for the Daily 20 email):
//   RESEND_API_KEY, DIGEST_CRON_SECRET (checked on the cron call), DIGEST_UNSUB_SECRET.
//
// Endpoints:
//   POST /  (header x-cron-secret)          — send whatever is due
//   POST /  { "kind": "confirmed", "id": <uuid> }  — no secret: the database, when a member
//        confirms their address. Sends only that member's day0, only once, only to their own
//        confirmed address and only within a week of signup, so a stray call does nothing useful.
//   POST /  (Authorization: a signed-in admin's token)
//        { "preview": "confirm"|"day0"|"day3"|"day7"|"day7none"|"catchup" }  → { subject, html }, nothing sent
//        { "test": "day0"|... }                          → one copy to that admin only
//        { "catchup": "send" }                          → the catch-up email to existing members
//   POST /  (header x-cron-secret, body { "catchup": "send" }) — the same, from a scheduled job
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

// Monthly challenges as YYYY-MM. Keep in step with web/src/lib/challenges.ts (CHALLENGES):
// add a month here when it's added there. January 2027 is undecided (Rob, Dec 18).
const CHALLENGE_MONTHS: Record<string, string> = { "2026-12": "The December Challenge" };
// A challenge is only worth mentioning with this many days left in the month (Rob, Dec 18).
const CHALLENGE_MIN_DAYS = 10;
// day0 can be sent this long after signup (a slow confirmer still gets a welcome).
const DAY0_WINDOW = 7 * DAY;
// Gap after day0 before day3 or day7 may go.
const AFTER_DAY0 = 20 * 3600000;

// Links carry UTM tags, the same pattern as the other emails: source = which email,
// medium = email, campaign = which step.
const utm = (path: string, step: string) =>
  `${BASE}${path}${path.includes("?") ? "&" : "?"}utm_source=welcome&utm_medium=email&utm_campaign=${step}`;

const sb = createClient(SUPABASE_URL, SERVICE_KEY);

type Step = "confirm" | "day0" | "day3" | "day7" | "catchup";
const STEPS: Step[] = ["confirm", "day0", "day3", "day7", "catchup"];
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

type Recap = { workouts: number; days: number; challenge: { title: string; count: number; next: boolean } | null };

/** "2026-12" → "2027-01". */
const nextMonth = (ym: string) => {
  const [y, m] = ym.split("-").map(Number);
  return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`;
};
/** Days left in the month, today included. */
const daysLeft = (today: string) => {
  const [y, m, d] = today.split("-").map(Number);
  return new Date(Date.UTC(y, m, 0)).getUTCDate() - d + 1;
};

/** A member's first week, and this month's challenge count. Their own rows only, never shown to anyone else. */
async function recap(uid: string, joined: string): Promise<Recap> {
  const today = todayEastern();
  const month = today.slice(0, 7);
  const since = joined.slice(0, 10) < `${month}-01` ? joined.slice(0, 10) : `${month}-01`;
  const { data } = await sb.from("results").select("date,source,daily20_date").eq("user_id", uid).gte("date", since);
  const rows = (data ?? []) as { date: string; source: string; daily20_date: string | null }[];
  const week = rows.filter((r) => r.date >= joined.slice(0, 10));
  let challenge: Recap["challenge"] = null;
  if (CHALLENGE_MONTHS[month] && daysLeft(today) >= CHALLENGE_MIN_DAYS) {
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
    challenge = { title: CHALLENGE_MONTHS[month], count, next: false };
  } else if (CHALLENGE_MONTHS[nextMonth(month)]) {
    // Too late in the month to get far: point at next month's instead, if there is one.
    challenge = { title: CHALLENGE_MONTHS[nextMonth(month)], count: 0, next: true };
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
          ${opts.unsub ? `<p style="margin:0 0 6px;font-size:11px;color:#999999;line-height:1.6;">You're getting this because you made a free HomeWODRx account.</p>
          <p style="margin:0;font-size:11px;color:#999999;">
            <a href="${opts.unsub}" style="color:#888888;">Turn off HomeWODRx news emails</a> &nbsp;·&nbsp;
            <a href="${BASE}/me" style="color:#888888;">Choose your emails</a>
          </p>` : `<p style="margin:0;font-size:11px;color:#999999;line-height:1.6;">You're getting this because a HomeWODRx account was started with this email address. This is the only reminder.</p>`}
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
    ? `${P(`Today's format: <strong class="text-strong" style="color:#1a1a1a;">${esc(wod.formatLabel ?? "a 20-minute workout")}</strong>. ${esc(wod.description ?? "")}`)}
       ${table((wod.rows ?? []).map((r: Any) => [esc(r.movement), esc(r.reps)]))}`
    : P("There's a new 20-minute workout every day, free, with a timer and a way to log your score.");
  const body = `
    ${P(`${hello(p.first)} welcome to HomeWODRx. Your account is free, and it keeps every workout you log in one place.`)}
    ${P("The easiest place to start is the Daily 20: one 20-minute workout a day, the same for everyone, with a built-in timer.")}
    ${wodBlock}
    ${button(utm("/daily-wod", "day0"), "Start Today's Workout")}
    ${P(`New to workouts like this? Start with the ${link(utm("/workouts/first-workout", "day0"), "First Workout")} instead: 12 minutes, no equipment, and an easier version of every move.`)}
    ${P("Whichever you do, log it when you're done and it goes into your History.")}
    ${P(`Your ${link(utm("/me#getting-started", "day0"), "account page")} has a short getting-started list. It ticks itself off as you go.`)}
    ${guide("day0")}`;
  return {
    subject: "Welcome to HomeWODRx: today's workout is ready",
    html: shell({ title: "Welcome to HomeWODRx", eyebrow: "Your free account", preheader: "Your first workout is one tap away.", body, unsub }),
  };
}

async function buildDay3(p: Person, unsub: string): Promise<Built> {
  // The First Workout on the site: no gear, basic moves, about 12 minutes (Rob, Dec 18).
  const body = `
    ${P(`${hello(p.first)} if you haven't had time for a workout yet, here's an easy one to start with: the First Workout. No equipment, about 12 minutes.`)}
    ${P(`<strong class="text-strong" style="color:#1a1a1a;">40 seconds on, 20 seconds off, two rounds</strong>. Six basic moves that work your whole body:`)}
    ${table([["Air Squats", "40 sec"], ["Push-Ups", "40 sec"], ["Glute Bridges", "40 sec"], ["Reverse Lunges", "40 sec"], ["Plank Hold", "40 sec"], ["Jumping Jacks", "40 sec"]])}
    ${P(`Every move has an easier version, like push-ups with your hands on a counter. The timer beeps at each change, and you can watch a demo of any move before you start.`)}
    ${button(utm("/workouts/first-workout", "day3"), "Start the First Workout")}
    ${P(`Already into this kind of training? ${link(utm("/daily-wod", "day3"), "Today's Daily 20")} is ready too.`)}`;
  return {
    subject: "Your first workout: 12 minutes, no equipment",
    html: shell({ title: "Your first workout", eyebrow: "An easy start", preheader: "Six basic moves, 12 minutes, nothing to buy.", body, unsub }),
  };
}

function challengeBlock(r: Recap, step: string): string {
  const c = r.challenge;
  if (!c) return "";
  const strong = (t: string) => `<strong class="text-strong" style="color:#1a1a1a;">${esc(t)}:</strong>`;
  const text = c.next
    ? `${strong(c.title)} starts on the 1st. Every workout you log counts, and there are badges at 10, 20 and 30.`
    : `${strong(c.title)} every workout you log this month counts, and there are badges at 10, 20 and 30.${c.count > 0 ? ` You're at ${c.count} so far.` : ""}`;
  return `${P(text)}${P(link(utm("/challenge", step), "See the challenge →"))}`;
}

async function buildDay7(p: Person, unsub: string, r: Recap): Promise<Built> {
  const n = r.workouts;
  if (n === 0) {
    // Nothing logged: maybe they train elsewhere. Show that any workout can go in, no WOD Builder pitch.
    const body = `
      ${P(`${hello(p.first)} it's been a week since you made your HomeWODRx account.`)}
      ${P("If you've been training somewhere else, at a class, the gym, on a run or at home, you can log that too. Pick the activity or type in your own workout, and it all goes into one History, on a calendar.")}
      ${button(utm("/log-workout", "day7"), "Log a Workout")}
      ${P(`Looking for something to do today? ${link(utm("/daily-wod", "day7"), "Today's Daily 20")} takes 20 minutes, or try the ${link(utm("/workouts/first-workout", "day7"), "First Workout")} if you're just starting out.`)}
      ${challengeBlock(r, "day7")}`;
    return {
      subject: "Log any workout, from anywhere",
      html: shell({ title: "Log any workout, from anywhere", eyebrow: "Week one", preheader: "Classes, runs, the gym: it all goes in one History.", body, unsub }),
    };
  }
  const body = `
    ${P(`${hello(p.first)} that's your first week on HomeWODRx. You logged ${n} workout${n === 1 ? "" : "s"} on ${r.days} day${r.days === 1 ? "" : "s"}.`)}
    ${P(`Every one is in your ${link(utm("/history", "day7"), "History")}, on a calendar.`)}
    ${button(utm("/daily-wod", "day7"), "Today's Daily 20")}
    ${challengeBlock(r, "day7")}
    ${P(`Short on time or gear? The ${link(utm("/wodbuilder", "day7"), "WOD Builder")} makes a workout for the minutes and equipment you have.`)}`;
  return {
    subject: "Your first week on HomeWODRx",
    html: shell({ title: "Your first week", eyebrow: "Week one", preheader: `${n} workout${n === 1 ? "" : "s"} logged in your first week.`, body, unsub }),
  };
}

/** A day after signup, if the email was never confirmed: one reminder, then nothing. */
function buildConfirm(): Built {
  const body = `
    ${P("Hi, you started making a free HomeWODRx account yesterday but didn't finish. It takes one more step: enter your email on the login page and type in the code we send.")}
    ${button(utm("/login?next=/me", "confirm"), "Finish Signing Up")}
    ${P("Your account keeps every workout you log in one place, with the Daily 20, the WOD Builder and a timer for each workout.")}
    ${P("Didn't sign up? Ignore this email and nothing else will be sent.")}`;
  return {
    subject: "One step left on your HomeWODRx account",
    html: shell({ title: "One step left", eyebrow: "Your free account", preheader: "Enter a code and your account is ready.", body, unsub: "" }),
  };
}

/** For members who joined before welcome emails existed: one short note on where things are. */
async function buildCatchup(p: Person, unsub: string, r: Recap): Promise<Built> {
  const challenge = challengeBlock(r, "catchup");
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
  if (step === "confirm") return buildConfirm();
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

/** The member's address, and whether they've confirmed it. */
async function emailOf(uid: string): Promise<{ email: string; confirmed: boolean } | null> {
  const { data } = await sb.auth.admin.getUserById(uid);
  const u = data?.user;
  return u?.email ? { email: u.email, confirmed: !!u.email_confirmed_at } : null;
}
async function emailFor(uid: string): Promise<string | null> {
  const e = await emailOf(uid);
  return e?.confirmed ? e.email : null;
}

async function sendOne(m: Member, step: Step, email: string, log: string[]) {
  if (!(await claim(m.id, step))) return;
  const p: Person = { uid: m.id, first: m.first_name, joined: m.created_at };
  const b = await build(step, p);
  const err = await send(email, b, step === "confirm" ? null : await unsubUrl(m.id));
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
  const { data: done } = await sb.from("welcome_emails").select("user_id,step,status,sent_at,created_at").in("user_id", members.map((m) => m.id));
  const has = new Set((done ?? []).map((d: Any) => `${d.user_id}:${d.step}`));
  // When day0 went (or when it was claimed, if it failed), to keep day3/day7 a day behind it.
  const day0At = new Map<string, number>();
  for (const d of (done ?? []) as Any[]) {
    if (d.step === "day0" && d.status !== "existing") day0At.set(d.user_id, new Date(d.sent_at ?? d.created_at).getTime());
  }
  const log: string[] = [];
  for (const m of members) {
    if (m.notifications?.product === false) continue;
    const age = Date.now() - new Date(m.created_at).getTime();
    const addr = await emailOf(m.id);
    if (!addr) continue;
    if (!addr.confirmed) {
      // Never finished signing up: one reminder between day 1 and day 3, then nothing.
      if (age >= 1 * DAY && age < 3 * DAY && !has.has(`${m.id}:confirm`)) {
        try { await sendOne(m, "confirm", addr.email, log); } catch (e) { log.push(`confirm ${m.id.slice(0, 8)}: ${(e as Error).message}`); }
      }
      continue; // the rest wait until the address is confirmed, while still in their windows
    }
    const recentDay0 = Date.now() - (day0At.get(m.id) ?? 0) < AFTER_DAY0;
    const due: Step | null =
      age < DAY0_WINDOW && !has.has(`${m.id}:day0`) ? "day0"
      : recentDay0 ? null
      : age >= 3 * DAY && age < 6 * DAY && !has.has(`${m.id}:day3`) ? "day3"
      : age >= 7 * DAY && age < 10 * DAY && !has.has(`${m.id}:day7`) ? "day7"
      : null;
    if (!due) continue;
    const email = addr.email;
    if (due === "day3" && (await hasLogged(m.id))) {
      await claim(m.id, "day3", "skipped"); // already training: no nudge needed
      continue;
    }
    try { await sendOne(m, due, email, log); } catch (e) { log.push(`${due} ${m.id.slice(0, 8)}: ${(e as Error).message}`); }
  }
  return json({ checked: members.length, log });
}

/** The database calls this when a member confirms their address: send day0 now. */
async function runConfirmed(id: string): Promise<Response> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return json({ ok: false });
  const { data: m } = await sb.from("profiles").select("id,first_name,created_at,notifications").eq("id", id).maybeSingle();
  if (!m) return json({ ok: false });
  if ((m as Member).notifications?.product === false) return json({ ok: true, skipped: "news off" });
  if (Date.now() - new Date((m as Member).created_at).getTime() >= DAY0_WINDOW) return json({ ok: true, skipped: "too old" });
  const email = await emailFor(id);
  if (!email) return json({ ok: true, skipped: "not confirmed" });
  const log: string[] = [];
  await sendOne(m as Member, "day0", email, log); // claim() makes this a no-op if day0 already went
  return json({ ok: true, log });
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
  const asked = String(body.preview ?? body.test ?? "");
  // day7none: the day-7 email as someone who logged nothing sees it.
  const step = (asked === "day7none" ? "day7" : asked) as Step;
  if (!STEPS.includes(step)) return json({ error: "say which email: confirm, day0, day3, day7, day7none or catchup" }, 400);
  // Built for the admin's own account, so day 7 shows their own numbers.
  const b = asked === "day7none"
    ? await buildDay7({ uid: me.id, first: me.first, joined: me.joined }, await unsubUrl(me.id), { ...(await recap(me.id, me.joined)), workouts: 0, days: 0 })
    : await build(step, { uid: me.id, first: me.first, joined: me.joined });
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
    if (CRON_SECRET && req.headers.get("x-cron-secret") === CRON_SECRET) {
      // A one-off scheduled job can send the catch-up email (Rob: "send tomorrow morning", Dec 18).
      const body: Any = await req.json().catch(() => ({}));
      return body?.catchup === "send" ? await runCatchup() : await runDue();
    }
    const me = await adminUser(req);
    if (me) return await handleAdmin(req, me);
    // No secret and not an admin: the only thing allowed is the "just confirmed" call.
    const body: Any = await req.json().catch(() => ({}));
    if (body?.kind === "confirmed" && typeof body.id === "string") return await runConfirmed(body.id);
    return json({ error: "unauthorized" }, 401);
  } catch (e) {
    return json({ error: (e as Error).message }, 500);
  }
});
