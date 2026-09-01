import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ListingCard } from "@/components/listing-card";

export const metadata: Metadata = {
  title: "Saved — Vanity",
};

export default async function SavedListingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // RLS on favorites already limits this to the signed-in user's own rows;
  // RLS on listings limits the join to ones still visible to them (approved,
  // or their own) — a listing that got unapproved or deleted after being
  // favorited just quietly drops out of this list.
  const { data: favorites } = await supabase
    .from("favorites")
    .select("listing:listings!listing_id(*, host:profiles!host_id(email_domain))")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const listings = (favorites ?? [])
    .map((f) => f.listing)
    .filter((listing): listing is NonNullable<typeof listing> => listing !== null);

  return (
    <main className="flex flex-1 flex-col px-6 py-8">
      <div className="mx-auto w-full max-w-md">
        <h1 className="mb-6 text-2xl font-serif font-medium tracking-tight text-zinc-900 dark:text-zinc-50">
          Saved
        </h1>

        {listings.length > 0 ? (
          <div className="flex flex-col gap-3">
            {listings.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                hostDomain={listing.host?.email_domain}
                isFavorited
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-zinc-300 px-6 py-12 text-center dark:border-zinc-700">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Nothing saved yet — tap the heart on a listing to keep track of it here.
            </p>
            <Link
              href="/listings"
              className="rounded-xl bg-accent-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-700"
            >
              Browse sublets
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
