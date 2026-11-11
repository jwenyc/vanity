import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DiscoverDeck, type DiscoverListing } from "./discover-deck";

export const metadata: Metadata = {
  title: "Discover — Vanity",
};

// One batch per page load. "Check for new listings" at the end of the deck
// refreshes this page, and since every decision is recorded, the next batch
// naturally excludes everything already saved or passed.
const BATCH_SIZE = 30;

export default async function DiscoverPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [{ data: favorites }, { data: passes }] = await Promise.all([
    supabase.from("favorites").select("listing_id").eq("user_id", user.id),
    supabase.from("listing_passes").select("listing_id").eq("user_id", user.id),
  ]);

  const decidedIds = [
    ...(favorites ?? []).map((f) => f.listing_id),
    ...(passes ?? []).map((p) => p.listing_id),
  ];

  let query = supabase
    .from("listings")
    .select(
      "id, neighborhood, price_monthly, bedrooms, bathrooms, start_date, end_date, description, photos, amenities, host:profiles!host_id(email_domain)",
    )
    .eq("approved", true)
    .eq("status", "active")
    .neq("host_id", user.id)
    .order("created_at", { ascending: false })
    .limit(BATCH_SIZE);

  if (decidedIds.length > 0) {
    query = query.not("id", "in", `(${decidedIds.join(",")})`);
  }

  const { data } = await query;

  const listings: DiscoverListing[] = (data ?? []).map((l) => ({
    id: l.id,
    neighborhood: l.neighborhood,
    price_monthly: l.price_monthly,
    bedrooms: l.bedrooms,
    bathrooms: l.bathrooms,
    start_date: l.start_date,
    end_date: l.end_date,
    description: l.description,
    photos: l.photos,
    amenities: l.amenities,
    hostDomain: l.host?.email_domain ?? null,
  }));

  return (
    <main className="flex flex-1 flex-col">
      <DiscoverDeck listings={listings} />
    </main>
  );
}
