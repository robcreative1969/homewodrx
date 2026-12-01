// ============================================================================
// HOMEWODRX — Admin member tools (the member page in the admin)
//
// Called by the admin site with the signed-in admin's token; anyone else gets 401.
//   POST { action: "get", id }      → { email, created_at, last_sign_in_at, blocked }
//   POST { action: "reset", id }    → emails the member a link to set a new password
//                                     (homewodrx.com/forgot-password; they get a code there)
//   POST { action: "block", id }    → stops them signing in (their data stays)
//   POST { action: "unblock", id }  → lets them sign in again
// Admins can't be blocked here, and nobody can block themselves.
//
// Secrets (already set): RESEND_API_KEY. Deploy with "Verify JWT" ON.
// ============================================================================

import { createClient } from "npm:@supabase/supabase-js@2";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const RESEND_KEY = Deno.env.get("RESEND_API_KEY") ?? "";
const FROM = "HomeWODRx <noreply@homewodrx.com>";
const BLOCK_FOR = "876000h"; // about 100 years: blocked until unblocked

const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

async function callerIsAdmin(req: Request): Promise<string | null> {
  const jwt = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!jwt) return null;
  const { data: { user } } = await sb.auth.getUser(jwt);
  if (!user) return null;
  const { data } = await sb.from("profiles").select("is_admin").eq("id", user.id).maybeSingle();
  return data?.is_admin === true ? user.id : null;
}

function resetEmail(name: string | null) {
  const hi = name ? `Hi ${esc(name)},` : "Hi,";
  return `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background-color:#f3f3f3;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f3f3f3;"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background-color:#ffffff;border-radius:16px;border:1px solid #e5e5e5;overflow:hidden;">
<tr><td><img src="https://homewodrx.com/brand/email-header.png" alt="HomeWODRx" width="560" style="display:block;width:100%;max-width:560px;height:auto;border:0;"/></td></tr>
<tr><td style="padding:28px 32px 32px;font-size:16px;line-height:1.55;color:#222222;">
<p style="margin:0 0 12px;">${hi}</p>
<p style="margin:0 0 12px;">Here's the link to set a new password for your free HomeWODRx account. Enter your email address there and we'll send you a code to sign in, then you can choose a new password.</p>
<p style="margin:0 0 24px;">If you didn't ask for this, you can ignore this email. Your account hasn't changed.</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td style="background-color:#C41212;border-radius:10px;">
<a href="https://homewodrx.com/forgot-password" style="display:inline-block;padding:14px 32px;font-size:15px;font-weight:800;color:#ffffff;text-decoration:none;border-radius:10px;">Set a new password</a>
</td></tr></table>
</td></tr></table>
</td></tr></table></body></html>`;
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);
  const me = await callerIsAdmin(req);
  if (!me) return reply({ error: "unauthorized" }, 401);

  const body = (await req.json().catch(() => ({}))) as { action?: string; id?: string };
  const id = String(body.id ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return reply({ error: "bad id" }, 400);
  const { data, error } = await sb.auth.admin.getUserById(id);
  const user = data?.user;
  if (error || !user) return reply({ error: "Member not found." }, 404);
  const blocked = !!user.banned_until && new Date(user.banned_until).getTime() > Date.now();

  switch (body.action) {
    case "get":
      return reply({ email: user.email ?? null, created_at: user.created_at, last_sign_in_at: user.last_sign_in_at ?? null, blocked });

    case "reset": {
      if (!user.email) return reply({ error: "This member has no email address." }, 400);
      if (!RESEND_KEY) return reply({ error: "RESEND_API_KEY not configured" }, 500);
      const { data: prof } = await sb.from("profiles").select("first_name").eq("id", id).maybeSingle();
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${RESEND_KEY}` },
        body: JSON.stringify({ from: FROM, to: [user.email], subject: "Set a new HomeWODRx password", html: resetEmail(prof?.first_name ?? null) }),
      });
      return res.ok ? reply({ ok: true, sent: user.email }) : reply({ error: `Email didn't send (${res.status}).` }, 502);
    }

    case "block":
    case "unblock": {
      if (id === me) return reply({ error: "You can't block yourself." }, 400);
      const { data: prof } = await sb.from("profiles").select("is_admin").eq("id", id).maybeSingle();
      if (prof?.is_admin) return reply({ error: "Admins can't be blocked here." }, 400);
      const { error: e } = await sb.auth.admin.updateUserById(id, { ban_duration: body.action === "block" ? BLOCK_FOR : "none" });
      if (e) return reply({ error: e.message }, 500);
      return reply({ ok: true, blocked: body.action === "block" });
    }

    default:
      return reply({ error: "bad action" }, 400);
  }
});
