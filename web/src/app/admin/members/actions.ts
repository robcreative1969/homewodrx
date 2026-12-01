"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { supabaseAnonKey, supabaseUrl } from "@/lib/supabase/env";

export type Done = { ok: boolean; message: string } | null;

const validId = (id: string) => /^[0-9a-f-]{36}$/i.test(id);
const NEEDS_DB = "This needs the database update first (2026-12-01_admin_member_tools.sql).";

/** Deletes a member. The database function checks again that the caller is an admin. */
export async function deleteMember(id: string): Promise<string | null> {
  if (!validId(id)) return "That member id isn't valid.";
  const { supabase } = await requireAdmin();
  const { error } = await supabase.rpc("admin_delete_member", { target: id });
  if (error) {
    if (error.message.includes("Could not find the function")) return "Deleting needs the database update first.";
    return error.message;
  }
  revalidatePath("/admin/members");
  revalidatePath("/admin");
  return null;
}

/** Calls the admin-member Edge Function as this admin (account details, password email, block). */
export async function memberTool(id: string, action: "get" | "reset" | "block" | "unblock"): Promise<Record<string, unknown>> {
  const { supabase } = await requireAdmin();
  if (!validId(id)) return { error: "That member id isn't valid." };
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return { error: "Your login expired. Log in again." };
  const res = await fetch(`${supabaseUrl()}/functions/v1/admin-member`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: supabaseAnonKey(), Authorization: `Bearer ${session.access_token}` },
    body: JSON.stringify({ action, id }),
    cache: "no-store",
  }).catch(() => null);
  if (!res) return { error: "Couldn't reach the admin-member function." };
  const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) return { error: (json.error as string) ?? (res.status === 404 ? "The admin-member function isn't deployed yet." : `error ${res.status}`) };
  return json;
}

export async function sendPasswordEmail(id: string): Promise<Done> {
  const j = await memberTool(id, "reset");
  return j.error ? { ok: false, message: `Not sent: ${j.error}` } : { ok: true, message: `Sent to ${j.sent}.` };
}

export async function setBlocked(id: string, block: boolean): Promise<Done> {
  const j = await memberTool(id, block ? "block" : "unblock");
  if (j.error) return { ok: false, message: String(j.error) };
  revalidatePath(`/admin/members/${id}`);
  return { ok: true, message: block ? "Blocked. They can't sign in until you unblock them." : "Unblocked. They can sign in again." };
}

export async function setUsername(id: string, username: string): Promise<Done> {
  const { supabase } = await requireAdmin();
  if (!validId(id)) return { ok: false, message: "That member id isn't valid." };
  const { data, error } = await supabase.rpc("admin_set_username", { p_target: id, p_username: String(username) });
  if (error) return { ok: false, message: error.code === "PGRST202" ? NEEDS_DB : error.message };
  if (data !== "ok") return { ok: false, message: String(data) };
  revalidatePath(`/admin/members/${id}`);
  revalidatePath("/admin/members");
  return { ok: true, message: "Username changed." };
}

export async function setMemberEmails(id: string, email: string, lists: { daily: boolean; blog: boolean; news: boolean }): Promise<Done> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.rpc("admin_set_member_emails", { p_email: String(email), p_daily: lists.daily === true, p_blog: lists.blog === true, p_news: lists.news === true });
  if (error) return { ok: false, message: error.message };
  if (data !== true) return { ok: false, message: "Couldn't find that member's account." };
  revalidatePath(`/admin/members/${id}`);
  revalidatePath("/admin/email");
  return { ok: true, message: "Emails saved." };
}

export async function deleteResult(memberId: string, resultId: string): Promise<Done> {
  const { supabase } = await requireAdmin();
  if (!validId(resultId) || !validId(memberId)) return { ok: false, message: "That result id isn't valid." };
  const { data, error } = await supabase.from("results").delete().eq("id", resultId).eq("user_id", memberId).select("id");
  if (error) return { ok: false, message: error.message };
  if (!data?.length) return { ok: false, message: NEEDS_DB };
  revalidatePath(`/admin/members/${memberId}`);
  return { ok: true, message: "Result removed." };
}
