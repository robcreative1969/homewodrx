// ============================================================================
// HOMEWODRX — New account / new email sign-up alert to the admins
//
// Called with just an id, so it needs no secret:
//   POST { kind: "member", id }      ← the database, when a profile is created (new account)
//   POST { kind: "subscriber", id }  ← the subscribe function, when a new address is added
// It looks the person up itself and only emails if they were created in the last
// 15 minutes, so a stray or repeated call can't send anything useful or old.
// Goes to every admin (profiles.is_admin = true).
//
// Secrets (already set): RESEND_API_KEY. Deploy with "Verify JWT" turned OFF.
// Needs the migration 2026-11-30_signup_alerts.sql.
// ============================================================================

import { createClient } from "npm:@supabase/supabase-js@2";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const RESEND_KEY = Deno.env.get("RESEND_API_KEY") ?? "";
const FROM = "HomeWODRx <noreply@homewodrx.com>";
const FRESH_MS = 15 * 60 * 1000;

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const fresh = (iso?: string | null) => !!iso && Date.now() - new Date(iso).getTime() < FRESH_MS;
const ok = (body: unknown) => new Response(JSON.stringify(body), { headers: { "Content-Type": "application/json" } });

async function adminEmails(): Promise<string[]> {
  const { data } = await sb.from("profiles").select("id").eq("is_admin", true);
  const out: string[] = [];
  for (const a of data ?? []) {
    const { data: u } = await sb.auth.admin.getUserById(a.id);
    if (u?.user?.email) out.push(u.user.email);
  }
  return out;
}

async function count(table: string) {
  const { count } = await sb.from(table).select("id", { count: "exact", head: true });
  return count ?? 0;
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const body = (await req.json().catch(() => ({}))) as { kind?: string; id?: string };
  const id = String(body.id ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return ok({ skipped: "bad id" });

  let subject: string, line: string, link: string, label: string;
  if (body.kind === "member") {
    const { data } = await sb.auth.admin.getUserById(id);
    const u = data?.user;
    if (!u?.email || !fresh(u.created_at)) return ok({ skipped: "not new" });
    const total = await count("profiles");
    subject = `New free account: ${u.email}`;
    line = `<strong>${esc(u.email)}</strong> just created a free account. That makes ${total.toLocaleString("en-US")} members.`;
    label = "New free account";
    link = "https://homewodrx.com/admin/members";
  } else if (body.kind === "subscriber") {
    const { data: s } = await sb.from("email_subscribers").select("email,daily,blog,news,subscribed_at").eq("id", id).maybeSingle();
    if (!s || !fresh(s.subscribed_at)) return ok({ skipped: "not new" });
    const what = [s.daily && "The Daily 20", s.blog && "Blog", s.news && "News"].filter(Boolean).join(", ") || "emails";
    const total = await count("email_subscribers");
    subject = `New email sign-up: ${s.email}`;
    line = `<strong>${esc(s.email)}</strong> signed up for ${esc(what)}. That makes ${total.toLocaleString("en-US")} email sign-ups.`;
    label = "New email sign-up";
    link = "https://homewodrx.com/admin/email";
  } else return ok({ skipped: "bad kind" });

  const to = await adminEmails();
  if (!RESEND_KEY || !to.length) return ok({ skipped: "no key or no admins" });
  // Same look as the Daily 20: logo band, white card, red button.
  const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background-color:#f3f3f3;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f3f3f3;"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background-color:#ffffff;border-radius:16px;border:1px solid #e5e5e5;overflow:hidden;">
<tr><td><img src="https://homewodrx.com/brand/email-header.png" alt="HomeWODRx" width="560" style="display:block;width:100%;max-width:560px;height:auto;border:0;"/></td></tr>
<tr><td style="padding:28px 32px 32px;">
<p style="margin:0 0 8px;font-size:12px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#C41212;">${label}</p>
<p style="margin:0 0 24px;font-size:17px;line-height:1.55;color:#222222;">${line}</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td style="background-color:#C41212;border-radius:10px;">
<a href="${link}" style="display:inline-block;padding:14px 32px;font-size:15px;font-weight:800;color:#ffffff;text-decoration:none;border-radius:10px;">See it in the admin</a>
</td></tr></table>
</td></tr></table>
<p style="margin:16px 0 0;font-size:11px;color:#999999;">Sent to HomeWODRx admins.</p>
</td></tr></table></body></html>`;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${RESEND_KEY}` },
    body: JSON.stringify({ from: FROM, to, subject, html }),
  });
  if (!res.ok) console.log("resend failed", res.status, await res.text());
  return ok({ sent: res.ok });
});
