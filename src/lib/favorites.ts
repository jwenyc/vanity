import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/types";

// Plain server-side helper (not a Server Action — called directly from
// Server Components during render, never invoked from the client), so it
// can take a live Supabase client rather than serializable arguments.
export async function getFavoritedIds(
  supabase: SupabaseClient<Database>,
  userId: string | null | undefined,
): Promise<Set<string>> {
  if (!userId) return new Set();

  const { data } = await supabase.from("favorites").select("listing_id").eq("user_id", userId);

  return new Set((data ?? []).map((f) => f.listing_id));
}
