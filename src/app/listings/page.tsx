import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ListingCard } from "@/components/listing-card";
import { SearchFilters } from "./search-filters";

export const metadata: Metadata = {
  title: "Browse — Vanity",
};

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

const SORT_OPTIONS = {
  newest: { column: "created_at" as const, ascending: false },
  price_asc: { column: "price_monthly" as const, ascending: true },
  price_desc: { column: "price_monthly" as const, ascending: false },
};

type SortKey = keyof typeof SORT_OPTIONS;

function isSortKey(value: string): value is SortKey {
  return value in SORT_OPTIONS;
}

export default async function BrowseListingsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: myProfile } = await supabase
    .from("profiles")
    .select("email_domain")
    .eq("id", user.id)
    .single();

  const neighborhood = first(params.neighborhood);
  const domain = first(params.domain).toLowerCase();
  const minPrice = first(params.minPrice);
  const maxPrice = first(params.maxPrice);
  const from = first(params.from);
  const to = first(params.to);
  const sortParam = first(params.sort);
  const sort: SortKey = isSortKey(sortParam) ? sortParam : "newest";

  let query = supabase
    .from("listings")
    .select("*, host:profiles!host_id!inner(email_domain, display_name)")
    .eq("approved", true)
    .eq("status", "active");

  if (neighborhood) query = query.eq("neighborhood", neighborhood);
  if (domain) query = query.eq("host.email_domain", domain);
  if (minPrice) query = query.gte("price_monthly", Number(minPrice));
  if (maxPrice) query = query.lte("price_monthly", Number(maxPrice));
  // A listing only matches if it covers the renter's whole desired window.
  if (from) query = query.lte("start_date", from);
  if (to) query = query.gte("end_date", to);

  const { column, ascending } = SORT_OPTIONS[sort];
  query = query.order(column, { ascending });

  const { data: listings, error } = await query;

  return (
    <main className="flex flex-1 flex-col px-6 py-8">
      <div className="mx-auto w-full max-w-md">
        <h1 className="mb-6 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Browse sublets
        </h1>

        <SearchFilters myDomain={myProfile?.email_domain ?? null} />

        <div className="mt-6 flex flex-col gap-3">
          {error && (
            <p className="text-sm text-red-600 dark:text-red-400">
              Something went wrong loading listings.
            </p>
          )}

          {!error && listings && listings.length > 0 ? (
            listings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} hostDomain={listing.host.email_domain} />
            ))
          ) : (
            <div className="rounded-2xl border border-dashed border-zinc-300 px-6 py-12 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
              No listings match those filters yet.
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
