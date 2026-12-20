import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * The premium switch (REBUILD-PLAN step 4). One row per member in `entitlements`, written only
 * from the SQL Editor or server code; members can read their own row and nothing else. Off for
 * everyone without a row. For now only Rob's two accounts have it, for testing premium features
 * before anyone else sees them (Rob, Dec 20). No payments.
 */
export async function hasPremium(supabase: SupabaseClient, userId: string): Promise<boolean> {
  const { data, error } = await supabase.from("entitlements").select("premium").eq("user_id", userId).maybeSingle();
  // Before the Dec 20 migration runs the table is missing: treat that as off.
  if (error) return false;
  return data?.premium === true;
}
