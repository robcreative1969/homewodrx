// ============================================================================
// HOMEWODRX — Daily WOD Digest Email
// Scheduled via pg_cron (10:00 UTC daily) → sends today's Daily 20 to every
// user with notifications.daily = true, and to every sign-up with the Daily 20
// switched on (email_subscribers.daily). An address on both gets one email (the
// member version). Every email has its own way to turn it off.
// Sign-ups get a one-line welcome on their first email and a free account invite.
// Also handles one-click unsubscribe (link and List-Unsubscribe header).
//
// ⚠️  SYNC WARNING: The workout-generation logic below is a direct port of
//     js/daily-wod.js (DailyWOD.generate). If you change the algorithm there,
//     change it HERE too, or the email will show a different workout than
//     the site.
//
// Secrets required (Dashboard → Edge Functions → Secrets):
//   RESEND_API_KEY       — Resend API key
//   DIGEST_CRON_SECRET   — shared secret checked on POST (must match cron job)
//   DIGEST_UNSUB_SECRET  — HMAC secret for unsubscribe tokens
//
// Endpoints:
//   POST /  (header x-cron-secret) — generate + send digest
//        optional JSON body: { "date": "YYYY-MM-DD", "test_email": "a@b.com" }
//   POST /  (header Authorization: a signed-in admin's token) — the admin Email page:
//        { "preview": true, "date"?, "test_as"? } returns { subject, html } without sending;
//        { "test": true, "date"?, "test_as"? } sends one copy to that admin only.
//   GET or POST /?action=unsub&uid=<uuid>&token=<hmac>  — member: daily off
// Sign-ups manage their emails at homewodrx.com/email-preferences (link in the footer);
// their one-click unsubscribe goes to the subscribe function.
//
// Needs the migration 2026-11-30_email_preferences.sql.
// ============================================================================

import { createClient } from "npm:@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY  = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const RESEND_KEY   = Deno.env.get("RESEND_API_KEY") ?? "";
const CRON_SECRET  = Deno.env.get("DIGEST_CRON_SECRET") ?? "";
const UNSUB_SECRET = Deno.env.get("DIGEST_UNSUB_SECRET") ?? "";

const FROM    = "HomeWODRx <noreply@homewodrx.com>";
const BASE    = "https://homewodrx.com";
const FN_BASE = `${SUPABASE_URL}/functions/v1/daily-wod-digest`;
const SUB_FN = `${SUPABASE_URL}/functions/v1/subscribe`;
// White logo baked onto a dark band: Gmail's dark mode flips background colours but not images.
const HEADER_IMG = `${BASE}/brand/email-header.png`;
const TAGLINE = "The training platform for functional fitness athletes, at the box, the health club, or at home.";

const sb = createClient(SUPABASE_URL, SERVICE_KEY);

// ───────────────────────────────────────────────────────────────────────────
// WORKOUT GENERATION — ported from js/daily-wod.js (keep in sync!)
// ───────────────────────────────────────────────────────────────────────────

const DEFAULT_CONFIG: Record<string, unknown> = {
  equipment: ["bodyweight", "kettlebell", "dumbbell", "pullupbar", "jumprope", "resistancebands"],
  difficultyByDay: { 0: "beginner", 1: "intermediate", 2: "advanced", 3: "intermediate", 4: "advanced", 5: "advanced", 6: "intermediate" },
  bodyFocusByDay:  { 0: "core", 1: "full-body", 2: "lower-body", 3: "upper-body", 4: "cardio", 5: "full-body", 6: "legs-glutes" },
  formatByDay:     { 0: "circuit", 1: "amrap", 2: "fortime", 3: "emom", 4: "amrap", 5: "fortime", 6: "circuit" },
  durationByDay:   { 0: [20, 20], 1: [20, 20], 2: [20, 20], 3: [20, 20], 4: [20, 20], 5: [20, 20], 6: [20, 20] },
};

// deno-lint-ignore no-explicit-any
type Move = any;

function seededRng(seed: number) {
  let s = seed;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) | 0;
    return (s >>> 0) / 4294967296;
  };
}

function getSeedForDate(dateStr: string) {
  const [y, m, day] = dateStr.split("-").map(Number);
  return y * 10000 + m * 100 + day;
}

async function loadMovements(): Promise<Record<string, Move[]>> {
  const { data, error } = await sb
    .from("movements")
    .select("name, equipment_category, tags, beginner_reps, intermediate_reps, advanced_reps, wod_tip, timed")
    .eq("daily_wod_eligible", true);
  if (error || !data || data.length === 0) throw new Error("Could not load movements: " + (error?.message ?? "empty"));
  const db: Record<string, Move[]> = {};
  data.forEach((m: Move) => {
    const cat = m.equipment_category || "bodyweight";
    if (!db[cat]) db[cat] = [];
    db[cat].push({
      name: m.name,
      tip: m.wod_tip || "",
      b: m.beginner_reps,
      i: m.intermediate_reps,
      a: m.advanced_reps,
      tags: m.tags || [],
      timed: m.timed || false,
    });
  });
  return db;
}

async function getConfig(): Promise<Record<string, unknown>> {
  const { data } = await sb.from("daily_wod_config").select("*").single();
  if (data) return { ...DEFAULT_CONFIG, ...(data as Move).config };
  return DEFAULT_CONFIG;
}

async function getManualOverride(dateStr: string): Promise<Move | null> {
  const { data } = await sb.from("daily_wods").select("*").eq("wod_date", dateStr).maybeSingle();
  return (data as Move)?.workout_data ?? null;
}

function buildPool(equipment: string[], level: string, bodyFocus: string, mdb: Record<string, Move[]>): Move[] {
  if (!mdb || Object.keys(mdb).length === 0) return [];
  let moves: Move[] = (mdb.bodyweight || []).map((m) => ({ ...m, _eq: "bodyweight" }));
  equipment.forEach((eq) => {
    const key = eq === "dumbbell" ? "dumbbells" : eq;
    if (eq !== "bodyweight" && mdb[key]) moves.push(...mdb[key].map((m) => ({ ...m, _eq: eq })));
  });
  moves = moves.filter((m) => !/(muscle.up)/i.test(m.name));
  if (level === "beginner") moves = moves.filter((m) => !/(snatch|toes.to.bar|double under|turkish)/i.test(m.name));
  if (level === "intermediate") moves = moves.filter((m) => !/(snatch|toes.to.bar|double under)/i.test(m.name));

  const BF_TAGS: Record<string, string[] | null> = {
    "full-body": null,
    "upper-body": ["push", "pull"],
    "lower-body": ["lower", "legs-glutes"],
    "core": ["core"],
    "push": ["push"],
    "pull": ["pull"],
    "legs-glutes": ["lower", "legs-glutes"],
    "cardio": ["cardio", "full"],
  };
  const tags = BF_TAGS[bodyFocus];
  if (tags) {
    const primary = moves.filter((m) => m.tags && m.tags.some((t: string) => tags.includes(t)));
    if (primary.length >= 3) moves = primary;
  }
  return moves;
}

function getReps(m: Move, level: string) {
  const r = m[level === "beginner" ? "b" : level === "intermediate" ? "i" : "a"];
  if (Array.isArray(r)) return r[0];
  return r;
}

function balancedPick(pool: Move[], count: number, rng: () => number): Move[] {
  const buckets: Record<string, Move[]> = { lower: [], push: [], pull: [], core: [], full: [], other: [] };
  pool.forEach((m) => {
    const t = m.tags || [];
    if (t.includes("full")) buckets.full.push(m);
    else if (t.includes("lower")) buckets.lower.push(m);
    else if (t.includes("push")) buckets.push.push(m);
    else if (t.includes("pull")) buckets.pull.push(m);
    else if (t.includes("core")) buckets.core.push(m);
    else buckets.other.push(m);
  });
  const order = count >= 5 ? ["lower", "push", "pull", "core", "full"]
    : count === 4 ? ["lower", "push", "pull", "core"]
    : count === 3 ? ["lower", "push", "core"]
    : ["lower", "push"];
  const result: Move[] = [];
  order.forEach((cat) => {
    const bk = [...buckets[cat]];
    if (bk.length) {
      const idx = Math.floor(rng() * bk.length);
      result.push(bk.splice(idx, 1)[0]);
      buckets[cat] = bk;
    }
  });
  while (result.length < count) {
    const rem = Object.values(buckets).flat().filter((m) => !result.includes(m));
    if (!rem.length) break;
    result.push(rem[Math.floor(rng() * rem.length)]);
  }

  const hasEquipInResult = result.some((m) => m._eq && m._eq !== "bodyweight");
  const equipInPool = pool.filter((m) => m._eq && m._eq !== "bodyweight");
  if (!hasEquipInResult && equipInPool.length > 0) {
    const eqPick = equipInPool[Math.floor(rng() * equipInPool.length)];
    const eqTags = eqPick.tags || [];
    let swapIdx = result.findIndex((m) => m._eq === "bodyweight" && m.tags && m.tags.some((t: string) => eqTags.includes(t)));
    if (swapIdx === -1) swapIdx = result.length - 1;
    result[swapIdx] = eqPick;
  }
  return result;
}

function genAMRAP(pool: Move[], level: string, duration: number, rng: () => number) {
  const count = duration <= 15 ? 3 : duration <= 25 ? 4 : 5;
  const sel = balancedPick(pool, count, rng);
  return {
    title: "Daily 20: AMRAP",
    format: "amrap",
    description: `Complete as many rounds as possible in ${duration} minutes. Pace yourself — the goal is consistent rounds from start to finish.`,
    rows: sel.map((m) => ({ movement: m.name, reps: String(getReps(m, level)), tip: m.tip, _eq: m._eq })),
    scoring: 'Record total rounds + reps (e.g. "8 rounds + 12 reps").',
  };
}

function genEMOM(pool: Move[], level: string, duration: number, rng: () => number) {
  const movCount = Math.min(4, Math.max(2, Math.floor(duration / 4)));
  const sel = balancedPick(pool, movCount, rng);
  return {
    title: "Daily 20: EMOM",
    format: "emom",
    description: `Every Minute On the Minute for ${duration} minutes. Complete the designated work at the top of each minute; rest whatever remains.`,
    rows: sel.map((m, i) => {
      const raw = getReps(m, level);
      const unit = /[a-zA-Z]/.test(String(raw)) ? "" : " reps";
      return { movement: m.name, reps: `Min ${i + 1} (repeat): ${raw}${unit}`, tip: m.tip, _eq: m._eq };
    }),
    scoring: "Track whether you finish each minute before the next starts.",
  };
}

function genForTime(pool: Move[], level: string, rng: () => number) {
  const rounds = level === "advanced" ? 4 : 3;
  const sel = balancedPick(pool, 3, rng);
  return {
    title: "Daily 20: For Time",
    format: "fortime",
    timeCap: 20,
    rounds,
    description: `Complete ${rounds} rounds for time. 20-minute time cap — if you hit the cap, record your reps completed.`,
    rows: sel.map((m) => ({ movement: m.name, reps: String(getReps(m, level)), tip: m.tip, _eq: m._eq })),
    scoring: `Record your finish time (${rounds} rounds). If you hit the 20-min cap, record rounds + reps completed.`,
  };
}

function genCircuit(pool: Move[], level: string, duration: number, rng: () => number) {
  const movCount = duration <= 15 ? 4 : duration <= 30 ? 5 : 6;
  const rounds = duration <= 15 ? 3 : duration <= 30 ? 4 : 5;
  const sel = balancedPick(pool, movCount, rng);
  return {
    title: "Daily 20: Circuit",
    format: "circuit",
    description: `Complete all ${movCount} movements back-to-back with minimal rest. Rest 60 seconds between rounds. ${rounds} rounds total.`,
    rows: sel.map((m) => ({ movement: m.name, reps: String(getReps(m, level)), tip: m.tip, _eq: m._eq })),
    scoring: "Record total time and round splits.",
  };
}

async function generateLocal(dateStr: string): Promise<Move> {
  const override = await getManualOverride(dateStr);
  if (override) return { ...override, duration: 20, isManual: true, date: dateStr };

  const [config, movementDB] = await Promise.all([getConfig(), loadMovements()]);
  const dayOfWeek = new Date(dateStr + "T12:00:00").getDay();
  const rng = seededRng(getSeedForDate(dateStr));

  const cfg = config as Move;
  const difficulty = cfg.difficultyByDay[dayOfWeek] || "intermediate";
  const bodyFocus  = cfg.bodyFocusByDay[dayOfWeek] || "full-body";
  const format     = cfg.formatByDay[dayOfWeek] || "amrap";
  const duration   = 20;
  const equipment  = cfg.equipment || ["bodyweight"];

  const pool = buildPool(equipment, difficulty, bodyFocus, movementDB);

  let workout: Move;
  if (format === "amrap") workout = genAMRAP(pool, difficulty, duration, rng);
  else if (format === "emom") workout = genEMOM(pool, difficulty, duration, rng);
  else if (format === "fortime") workout = genForTime(pool, difficulty, rng);
  else workout = genCircuit(pool, difficulty, duration, rng);

  const EQUIPMENT_LABELS: Record<string, string> = {
    bodyweight: "Bodyweight", kettlebell: "Kettlebell", dumbbell: "Dumbbell",
    pullupbar: "Pull-Up Bar", jumprope: "Jump Rope", resistancebands: "Resistance Bands",
    barbell: "Barbell", box: "Box", medicineball: "Medicine Ball", rings: "Rings",
    slamball: "Slam Ball", running: "Treadmill", rower: "Rowing Machine", assaultbike: "Assault Bike",
  };
  const usedEqKeys = [...new Set((workout.rows || []).map((r: Move) => r._eq).filter(Boolean))] as string[];
  const usedEquipment = usedEqKeys.filter((k) => k !== "bodyweight").map((k) => EQUIPMENT_LABELS[k] || k);
  if (workout.rows) workout.rows.forEach((r: Move) => delete r._eq);

  return { ...workout, date: dateStr, difficulty, bodyFocus, equipment: usedEquipment, duration, isManual: false };
}

// ───────────────────────────────────────────────────────────────────────────
// UNSUBSCRIBE TOKENS (HMAC-SHA256 of uid)
// ───────────────────────────────────────────────────────────────────────────

// The site's own Daily 20 (homewodrx.com/api/daily-20), so the email always shows the
// same workout as the website. Falls back to this function's older copy of the
// generator only if the site can't be reached.
async function generate(dateStr: string): Promise<Move> {
  try {
    const res = await fetch(`https://homewodrx.com/api/daily-20?date=${dateStr}`, { signal: AbortSignal.timeout(10000) });
    if (res.ok) {
      const j = await res.json();
      if (j?.daily20?.rows?.length) return { ...j.daily20, duration: 20, date: dateStr } as Move;
    }
  } catch (_) { /* use the fallback below */ }
  return generateLocal(dateStr);
}

async function hmacHex(value: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(UNSUB_SECRET),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

// ───────────────────────────────────────────────────────────────────────────
// EMAIL HTML
// ───────────────────────────────────────────────────────────────────────────

const FMT_LABEL: Record<string, string> = { amrap: "AMRAP", emom: "EMOM", fortime: "For Time", circuit: "Circuit" };
const FOCUS_LABEL: Record<string, string> = {
  "full-body": "Full Body", "upper-body": "Upper Body", "lower-body": "Lower Body",
  "core": "Core", "cardio": "Conditioning", "legs-glutes": "Legs & Glutes",
};
const cap = (s: string) => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
const esc = (s: string) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// For sign-ups: the welcome line, the free account box, and a link to choose their emails.
type Extras = { intro?: string; promo?: boolean; prefsUrl?: string };

// Links back to the site say which email they came from, so the admin dashboard can count visits
// from each one (Rob, Dec 17 2026). The email is named, never the person. The email-preferences
// and unsubscribe links stay as they are, and a link that already has a tag keeps it.
function tagLinks(emailHtml: string, source: string, campaign: string): string {
  const name = campaign.toLowerCase().replace(/[^a-z0-9._-]+/g, "-").slice(0, 40);
  const tags = `utm_source=${source}&amp;utm_medium=email&amp;utm_campaign=${name}`;
  return emailHtml.replace(/href="(https:\/\/(?:www\.)?homewodrx\.com(?:[/?][^"#]*)?)(#[^"]*)?"/g, (all, url: string, hash = "") =>
    /utm_|\/email-preferences|unsubscribe/i.test(url) ? all : `href="${url}${url.includes("?") ? "&amp;" : "?"}${tags}${hash}"`);
}

function buildEmailHtml(wod: Move, dateStr: string, firstName: string | null, unsubUrl: string, extras: Extras = {}): string {
  const d = new Date(dateStr + "T12:00:00");
  const dateLabel = d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  const hi = firstName ? `Hey ${esc(firstName)} —` : "Hey —";
  const fmt = FMT_LABEL[wod.format] || cap(wod.format || "");
  const focus = FOCUS_LABEL[wod.bodyFocus] || cap(wod.bodyFocus || "");
  const equip = (wod.equipment && wod.equipment.length) ? wod.equipment.join(" · ") : "No Equipment";

  const movementRows = (wod.rows || []).map((r: Move, i: number) => `
    <tr class="${i === 0 ? "" : "mv-row"}">
      <td class="mv-name" style="padding:11px 14px;border-top:${i === 0 ? "none" : "1px solid #eeeeee"};font-size:14px;font-weight:700;color:#1a1a1a;">${esc(r.movement)}</td>
      <td align="right" class="mv-reps" style="padding:11px 14px;border-top:${i === 0 ? "none" : "1px solid #eeeeee"};font-size:14px;color:#C41212;font-weight:800;white-space:nowrap;">${esc(r.reps)}</td>
    </tr>`).join("");

  return tagLinks(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light dark">
  <meta name="supported-color-schemes" content="light dark">
  <title>The Daily 20 — ${esc(dateLabel)}</title>
  <style>
    :root { color-scheme: light dark; supported-color-schemes: light dark; }
    @media (prefers-color-scheme: dark) {
      .bg-page      { background-color:#161616 !important; }
      .card         { background-color:#222222 !important; border-color:#333333 !important; }
      .text-head    { color:#f5f5f5 !important; }
      .text-body    { color:#c9c9c9 !important; }
      .text-eyebrow { color:#ff5a5a !important; }
      .meta-box     { background-color:#2a2a2a !important; border-color:#3a3a3a !important; color:#b0b0b0 !important; }
      .meta-strong  { color:#f0f0f0 !important; }
      .mv-table     { border-color:#3a3a3a !important; }
      .mv-row td    { border-top-color:#333333 !important; }
      .mv-name      { color:#f0f0f0 !important; }
      .mv-reps      { color:#ff5a5a !important; }
      .divider      { border-top-color:#333333 !important; }
      .scoring      { color:#b0b0b0 !important; }
      .scoring-strong { color:#f0f0f0 !important; }
    }
  </style>
</head>
<body class="bg-page" style="margin:0;padding:0;background-color:#f3f3f3;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;">
  <span style="display:none;font-size:1px;color:#f3f3f3;max-height:0;max-width:0;opacity:0;overflow:hidden;">${esc(fmt)} · ${esc(focus)} · 20 minutes. Your Daily 20 for ${esc(dateLabel)} is ready.</span>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="bg-page" style="background-color:#f3f3f3;">
    <tr><td align="center" style="padding:40px 16px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="card" style="max-width:560px;background-color:#ffffff;border-radius:16px;border:1px solid #e5e5e5;overflow:hidden;">
        <tr><td style="padding:0;line-height:0;font-size:0;">
          <a href="${BASE}" style="text-decoration:none;"><img src="${HEADER_IMG}" alt="HomeWODRx" width="560" style="display:block;width:100%;max-width:560px;height:auto;border:0;"/></a>
        </td></tr>
        <tr><td style="padding:28px 40px 6px;">
          <p class="text-eyebrow" style="margin:0 0 4px;font-size:12px;font-weight:800;letter-spacing:1.5px;text-transform:uppercase;color:#C41212;">The Daily 20 · ${esc(dateLabel)}</p>
          <h1 class="text-head" style="margin:0 0 10px;font-size:26px;font-weight:800;color:#1a1a1a;line-height:1.2;letter-spacing:-0.3px;">${esc(wod.title || "Daily 20")}</h1>
          ${extras.intro ? `<p class="text-body" style="margin:0 0 12px;font-size:15px;color:#444444;line-height:1.7;">${esc(extras.intro)}</p>` : ""}
          <p class="text-body" style="margin:0 0 18px;font-size:15px;color:#444444;line-height:1.7;">${hi} today's workout is ready. ${esc(wod.description || "")}</p>
        </td></tr>
        <tr><td style="padding:0 40px 18px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td class="meta-box" style="background-color:#fafafa;border:1px solid #e5e5e5;border-radius:10px;padding:10px 14px;font-size:12px;color:#666666;">
                <strong class="meta-strong" style="color:#1a1a1a;">${esc(fmt)}</strong> &nbsp;·&nbsp; ${esc(focus)} &nbsp;·&nbsp; ${cap(esc(wod.difficulty || ""))} &nbsp;·&nbsp; 20 min &nbsp;·&nbsp; ${esc(equip)}
              </td>
            </tr>
          </table>
        </td></tr>
        <tr><td style="padding:0 40px 22px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="mv-table" style="border:1px solid #e5e5e5;border-radius:10px;overflow:hidden;">
            ${movementRows}
          </table>
          ${wod.scoring ? `<p class="scoring" style="margin:12px 0 0;font-size:12px;color:#666666;line-height:1.6;"><strong class="scoring-strong" style="color:#1a1a1a;">Scoring:</strong> ${esc(wod.scoring)}</p>` : ""}
        </td></tr>
        <tr><td align="center" style="padding:0 40px 30px;">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0">
            <tr><td style="background-color:#C41212;border-radius:10px;">
              <a href="${BASE}/daily-wod" style="display:inline-block;padding:16px 44px;font-size:16px;font-weight:800;color:#ffffff;text-decoration:none;letter-spacing:0.3px;border-radius:10px;">Start Today's Workout</a>
            </td></tr>
          </table>
          <p class="text-body" style="margin:14px 0 0;font-size:12px;color:#888888;">Pair it with <a href="${BASE}/daily-wod#daily-10-title" style="color:#C41212;font-weight:600;">The Daily 10 stretch</a> when you're done.</p>
        </td></tr>
        ${extras.promo ? `<tr><td style="padding:0 40px 26px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr><td class="meta-box" style="background-color:#fafafa;border:1px solid #e5e5e5;border-radius:10px;padding:16px 18px;">
              <p class="text-head" style="margin:0 0 4px;font-size:15px;font-weight:800;color:#1a1a1a;">Track your training with a free account</p>
              <p class="text-body" style="margin:0 0 8px;font-size:13px;color:#444444;line-height:1.6;">Log every workout, chase your PRs, build your streak and take on challenges. All you need is an email address.</p>
              <a href="${BASE}/free-account" style="font-size:13px;font-weight:700;color:#C41212;text-decoration:none;">See what's included &rarr;</a>
            </td></tr>
          </table>
        </td></tr>` : ""}
        <tr><td style="padding:0 40px;"><div class="divider" style="border-top:1px solid #e5e5e5;"></div></td></tr>
        <tr><td align="center" style="padding:20px 40px 30px;">
          <p style="margin:0 0 6px;font-size:11px;color:#999999;line-height:1.6;">
            You're receiving this because you signed up for the Daily 20 email.
          </p>
          <p style="margin:0;font-size:11px;color:#999999;">
            ${extras.prefsUrl
              ? `<a href="${extras.prefsUrl}" style="color:#888888;">Choose your emails or unsubscribe</a>`
              : `<a href="${unsubUrl}" style="color:#888888;">Unsubscribe</a>`}
          </p>
        </td></tr>
      </table>
      <p style="margin:18px 0 0;font-size:11px;color:#aaaaaa;line-height:1.6;">${TAGLINE}<br>© ${new Date().getFullYear()} HomeWODRx · <a href="${BASE}" style="color:#aaaaaa;">homewodrx.com</a></p>
    </td></tr>
  </table>
</body>
</html>`, "daily20", dateStr);
}

// ───────────────────────────────────────────────────────────────────────────
// HANDLERS
// ───────────────────────────────────────────────────────────────────────────

async function handleUnsubscribe(url: URL): Promise<Response> {
  const uid = url.searchParams.get("uid") ?? "";
  const token = url.searchParams.get("token") ?? "";
  const ok = !!(UNSUB_SECRET && uid && token) && token === (await hmacHex(uid));
  let body: string;
  if (!ok) {
    body = "<h1>That link didn't work</h1><p>This unsubscribe link is invalid or has expired. Email hello@homewodrx.com and we'll take you off the list.</p>";
  } else {
    const { data } = await sb.from("profiles").select("notifications").eq("id", uid).maybeSingle();
    const notif = { ...((data as Move)?.notifications ?? {}), daily: false };
    await sb.from("profiles").update({ notifications: notif }).eq("id", uid);
    body = "<h1>You're unsubscribed</h1><p>You won't get the Daily 20 email anymore. Today's workout is always at <a href='https://homewodrx.com/daily-wod'>homewodrx.com/daily-wod</a>.</p>";
  }
  return new Response(
    `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>HomeWODRx</title></head>
     <body style="font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;background:#f3f3f3;margin:0;padding:60px 16px;text-align:center;">
     <div style="max-width:480px;margin:0 auto;background:#fff;border:1px solid #e5e5e5;border-radius:16px;overflow:hidden;">
     <img src="${HEADER_IMG}" alt="HomeWODRx" width="480" style="display:block;width:100%;height:auto;border:0;"/><div style="padding:32px;">${body}</div></div></body></html>`,
    { status: ok ? 200 : 400, headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
}

const WELCOME = "Thanks for signing up for the Daily 20 email. It will arrive every morning.";
const WELCOME_LATE = "Thanks for signing up for the Daily 20 email, and sorry it took us a while to get it to you. From today, it will arrive every morning.";

type Signup = { id: string | number; email: string; subscribed_at: string; first_sent_at: string | null };

/** Sign-ups with the Daily 20 on, minus addresses already getting it as members. */
async function signupRecipients(skip: Set<string>): Promise<(Signup & { hasAccount: boolean })[]> {
  const { data, error } = await sb
    .from("email_subscribers")
    .select("id,email,subscribed_at,first_sent_at")
    .eq("daily", true)
    .limit(5000);
  if (error) throw new Error(error.message);
  const accountEmails = new Set<string>();
  for (let page = 1; ; page++) {
    const { data: users, error: e } = await sb.auth.admin.listUsers({ page, perPage: 1000 });
    if (e) throw new Error(e.message);
    for (const u of users.users) if (u.email) accountEmails.add(u.email.toLowerCase());
    if (users.users.length < 1000) break;
  }
  const seen = new Set<string>(skip);
  return ((data ?? []) as Signup[])
    .filter((s) => {
      const e = s.email.toLowerCase();
      if (seen.has(e)) return false;
      seen.add(e);
      return true;
    })
    .map((s) => ({ ...s, hasAccount: accountEmails.has(s.email.toLowerCase()) }));
}

/** The signed-in admin calling from the admin's Email page, or null. */
async function adminEmail(req: Request): Promise<{ email: string; name: string | null } | null> {
  const jwt = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!jwt) return null;
  const { data: { user } } = await sb.auth.getUser(jwt);
  if (!user?.email) return null;
  const { data } = await sb.from("profiles").select("is_admin,first_name").eq("id", user.id).maybeSingle();
  return data?.is_admin === true ? { email: user.email, name: data.first_name ?? null } : null;
}

/**
 * Admin page: { preview: true, date?, test_as? } returns the email without sending it;
 * { test: true, date?, test_as? } sends one copy to the admin's own address. Never the list.
 */
async function handleAdmin(req: Request, me: { email: string; name: string | null }): Promise<Response> {
  let body: Move = {};
  try { body = await req.json(); } catch { /* empty body is fine */ }
  const dateStr: string = /^\d{4}-\d{2}-\d{2}$/.test(String(body.date ?? "")) ? body.date : new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" });
  const wod = await generate(dateStr);
  const asSub = body.test_as === "subscriber";
  const q = `sid=test&token=${await hmacHex("sub:test")}`;
  const unsubUrl = asSub ? `${SUB_FN}?action=unsub&list=daily&${q}` : `${FN_BASE}?action=unsub&uid=test&token=${await hmacHex("test")}`;
  const extras: Extras = asSub ? { intro: WELCOME, promo: true, prefsUrl: `${BASE}/email-preferences?${q}` } : {};
  const subject = digestSubject(wod, dateStr);
  const html = buildEmailHtml(wod, dateStr, asSub ? null : me.name, unsubUrl, extras);
  const reply = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { "Content-Type": "application/json" } });
  if (body.preview) return reply({ date: dateStr, subject, html });
  if (!RESEND_KEY) return reply({ error: "RESEND_API_KEY not configured" }, 500);
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "Authorization": `Bearer ${RESEND_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [me.email], subject: `[Test] ${subject}`, html }),
  });
  return res.ok ? reply({ sent: me.email }) : reply({ error: `Resend ${res.status}` }, 502);
}

function digestSubject(wod: Move, dateStr: string) {
  const d = new Date(dateStr + "T12:00:00");
  const dayName = d.toLocaleDateString("en-US", { weekday: "long" });
  return `Your Daily 20 for ${dayName}: ${FMT_LABEL[wod.format] || "WOD"} · ${FOCUS_LABEL[wod.bodyFocus] || ""}`.trim();
}

async function handleSend(req: Request): Promise<Response> {
  if (!CRON_SECRET || req.headers.get("x-cron-secret") !== CRON_SECRET) {
    const me = await adminEmail(req);
    if (me) return await handleAdmin(req, me);
    return new Response(JSON.stringify({ error: "unauthorized" }), { status: 401, headers: { "Content-Type": "application/json" } });
  }
  if (!RESEND_KEY) {
    return new Response(JSON.stringify({ error: "RESEND_API_KEY not configured" }), { status: 500, headers: { "Content-Type": "application/json" } });
  }

  let body: Move = {};
  try { body = await req.json(); } catch { /* empty body is fine */ }

  // "Today" in US Eastern time — matches when US users open the site
  const dateStr: string = body.date ||
    new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" });

  const wod = await generate(dateStr);

  // Recipients: members who turned the email on, then sign-ups with it on (one email per address).
  // unsubUrl is the one-click target in the List-Unsubscribe header (and the members' footer link).
  type Recipient = { email: string; first_name: string | null; unsubUrl: string; extras: Extras; subscriberId?: string };
  const memberUnsub = async (uid: string) => `${FN_BASE}?action=unsub&uid=${encodeURIComponent(uid)}&token=${await hmacHex(uid)}`;
  const signupLinks = async (sid: string) => {
    const q = `sid=${encodeURIComponent(sid)}&token=${await hmacHex(`sub:${sid}`)}`;
    return { unsubUrl: `${SUB_FN}?action=unsub&list=daily&${q}`, prefsUrl: `${BASE}/email-preferences?${q}` };
  };
  const recipients: Recipient[] = [];
  const notes: string[] = [];
  if (body.test_email) {
    // body.test_as: "subscriber" previews what a home page sign-up gets (welcome line + free account box).
    const asSub = body.test_as === "subscriber";
    const links = await signupLinks("test");
    recipients.push({
      email: body.test_email,
      first_name: asSub ? null : "Test",
      unsubUrl: asSub ? links.unsubUrl : await memberUnsub("test"),
      extras: asSub ? { intro: WELCOME_LATE, promo: true, prefsUrl: links.prefsUrl } : {},
    });
  } else {
    const { data, error } = await sb.rpc("get_digest_recipients");
    if (error) return new Response(JSON.stringify({ error: error.message }), { status: 500, headers: { "Content-Type": "application/json" } });
    for (const r of (data ?? []) as { user_id: string; email: string; first_name: string | null }[]) {
      recipients.push({ email: r.email, first_name: r.first_name, unsubUrl: await memberUnsub(r.user_id), extras: {} });
    }
    try {
      const memberEmails = new Set(recipients.map((r) => r.email.toLowerCase()));
      for (const s of await signupRecipients(memberEmails)) {
        const age = Date.now() - new Date(s.subscribed_at).getTime();
        const intro = s.first_sent_at ? undefined : age > 3 * 86400000 ? WELCOME_LATE : WELCOME;
        const links = await signupLinks(String(s.id));
        recipients.push({ email: s.email, first_name: null, unsubUrl: links.unsubUrl, extras: { intro, promo: !s.hasAccount, prefsUrl: links.prefsUrl }, subscriberId: s.first_sent_at ? undefined : String(s.id) });
      }
    } catch (e) {
      // The sign-up list failing must never stop the members' email.
      notes.push(`sign-ups skipped: ${(e as Error).message}`);
    }
  }

  const subject = digestSubject(wod, dateStr);

  let sent = 0;
  const errors: string[] = [];
  for (const r of recipients) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { "Authorization": `Bearer ${RESEND_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: FROM,
          to: [r.email],
          subject,
          html: buildEmailHtml(wod, dateStr, r.first_name, r.unsubUrl, r.extras),
          headers: { "List-Unsubscribe": `<${r.unsubUrl}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
        }),
      });
      if (!res.ok) errors.push(`${r.email}: ${res.status} ${await res.text()}`);
      else {
        sent++;
        // The welcome line only goes out once.
        if (r.subscriberId) await sb.from("email_subscribers").update({ first_sent_at: new Date().toISOString() }).eq("id", r.subscriberId);
      }
      // Resend free tier rate limit ≈ 2 req/s
      await new Promise((resolve) => setTimeout(resolve, 600));
    } catch (e) {
      errors.push(`${r.email}: ${(e as Error).message}`);
    }
  }

  return new Response(
    JSON.stringify({ date: dateStr, title: wod.title, recipients: recipients.length, sent, errors, notes }),
    { status: 200, headers: { "Content-Type": "application/json" } },
  );
}

Deno.serve(async (req: Request) => {
  try {
    const url = new URL(req.url);
    // GET is the link in the email; POST is the mail app's one-click unsubscribe button.
    if ((req.method === "GET" || req.method === "POST") && url.searchParams.get("action") === "unsub") return await handleUnsubscribe(url);
    if (req.method === "POST") return await handleSend(req);
    return new Response("Method not allowed", { status: 405 });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), { status: 500, headers: { "Content-Type": "application/json" } });
  }
});
