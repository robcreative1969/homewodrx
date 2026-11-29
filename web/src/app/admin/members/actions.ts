"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";

/** Deletes a member. The database function checks again that the caller is an admin. */
export async function deleteMember(id: string): Promise<string | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return "That member id isn't valid.";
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
