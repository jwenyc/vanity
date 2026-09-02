import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/types";

// Fire-and-forget from the listing detail page — records that this viewer
// has seen this listing, if they haven't already (the primary key on
// (listing_id, viewer_id) means a repeat visit just no-ops rather than
// erroring). Never call this for the listing's own host viewing their own
// listing — that's the caller's job to skip, not this function's.
export async function recordListingView(
  supabase: SupabaseClient<Database>,
  listingId: string,
  viewerId: string,
) {
  await supabase
    .from("listing_views")
    .upsert(
      { listing_id: listingId, viewer_id: viewerId },
      { onConflict: "listing_id,viewer_id", ignoreDuplicates: true },
    );
}

export async function getListingViewCount(
  supabase: SupabaseClient<Database>,
  listingId: string,
): Promise<number> {
  const { count } = await supabase
    .from("listing_views")
    .select("*", { count: "exact", head: true })
    .eq("listing_id", listingId);

  return count ?? 0;
}
