import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ListingCard } from "@/components/listing-card";
import { getFavoritedIds } from "@/lib/favorites";
import { cleanAmenities } from "@/lib/amenities";
import { isPersonalEmailDomain } from "@/lib/free-email";
import { getGuideByName, guidePath } from "@/lib/neighborhood-guides";
import { SearchFilters } from "./search-filters";

const PAGE_SIZE = 12;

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
  // Same underlying DB order as "newest" — the company-first reordering
  // happens client-side after the fetch, see below.
  company_first: { column: "created_at" as const, ascending: false },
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
  const amenities = cleanAmenities(
    Array.isArray(params.amenities) ? params.amenities : [params.amenities],
  );
  const sortParam = first(params.sort);
  const sort: SortKey = isSortKey(sortParam) ? sortParam : "newest";

  const pageParam = Number(first(params.page));
  const page = Number.isInteger(pageParam) && pageParam > 0 ? pageParam : 1;
  const rangeStart = (page - 1) * PAGE_SIZE;
  const rangeEnd = rangeStart + PAGE_SIZE - 1;

  let query = supabase
    .from("listings")
    .select("*, host:profiles!host_id!inner(email_domain, display_name)", { count: "exact" })
    .eq("approved", true)
    .eq("status", "active");

  if (neighborhood) query = query.eq("neighborhood", neighborhood);
  if (domain) query = query.eq("host.email_domain", domain);
  if (minPrice) query = query.gte("price_monthly", Number(minPrice));
  if (maxPrice) query = query.lte("price_monthly", Number(maxPrice));
  // A listing only matches if it covers the renter's whole desired window.
  if (from) query = query.lte("start_date", from);
  if (to) query = query.gte("end_date", to);
  // Array "contains": a listing matches only if it has every ticked amenity.
  if (amenities.length > 0) query = query.contains("amenities", amenities);

  const { column, ascending } = SORT_OPTIONS[sort];
  query = query.order(column, { ascending }).range(rangeStart, rangeEnd);

  const [{ data, count, error }, favoritedIds] = await Promise.all([
    query,
    getFavoritedIds(supabase, user.id),
  ]);
  const totalPages = count ? Math.max(1, Math.ceil(count / PAGE_SIZE)) : 1;

  // Bubble listings from the viewer's own company/school to the top of
  // this page's results, preserving the underlying (newest-first) order
  // otherwise — Array.prototype.sort is stable, so ties don't reshuffle.
  const myDomain =
    myProfile?.email_domain && !isPersonalEmailDomain(myProfile.email_domain)
      ? myProfile.email_domain
      : undefined;
  const listings =
    sort === "company_first" && myDomain && data
      ? [...data].sort((a, b) => {
          const aMatch = a.host.email_domain === myDomain ? 0 : 1;
          const bMatch = b.host.email_domain === myDomain ? 0 : 1;
          return aMatch - bMatch;
        })
      : data;

  // Keep every active filter/sort when linking to the previous/next page.
  const pageHref = (targetPage: number) => {
    const qp = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (key === "page" || !value) continue;
      // Amenities can repeat (?amenities=a&amenities=b); everything else is single-valued.
      if (key === "amenities") {
        for (const a of amenities) qp.append("amenities", a);
        continue;
      }
      qp.set(key, first(value));
    }
    if (targetPage > 1) qp.set("page", String(targetPage));
    const qs = qp.toString();
    return qs ? `/listings?${qs}` : "/listings";
  };

  return (
    <main className="flex flex-1 flex-col px-6 py-8">
      <div className="mx-auto w-full max-w-md">
        <h1 className="mb-2 text-2xl font-serif font-medium tracking-tight text-zinc-900 dark:text-zinc-50">
          Browse sublets
        </h1>
        {neighborhood && getGuideByName(neighborhood) ? (
          <Link
            href={guidePath(neighborhood)}
            className="mb-6 inline-block text-sm font-medium text-accent-600 underline-offset-2 hover:underline dark:text-accent-700"
          >
            New to {neighborhood}? Read the neighborhood guide &rsaquo;
          </Link>
        ) : (
          <div className="mb-4" />
        )}

        <SearchFilters myDomain={myDomain ?? null} selectedAmenities={amenities} />

        <div className="mt-6 flex flex-col gap-3">
          {error && (
            <p className="text-sm text-red-600 dark:text-red-400">
              Something went wrong loading listings.
            </p>
          )}

          {!error && listings && listings.length > 0 ? (
            listings.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                hostDomain={listing.host.email_domain}
                isFavorited={favoritedIds.has(listing.id)}
              />
            ))
          ) : (
            <div className="rounded-2xl border border-dashed border-zinc-300 px-6 py-12 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
              No listings match those filters yet.
            </div>
          )}
        </div>

        {!error && listings && listings.length > 0 && totalPages > 1 && (
          <div className="mt-6 flex items-center justify-between">
            {page > 1 ? (
              <Link
                href={pageHref(page - 1)}
                className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
              >
                ← Previous
              </Link>
            ) : (
              <span />
            )}
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              Page {page} of {totalPages}
            </span>
            {page < totalPages ? (
              <Link
                href={pageHref(page + 1)}
                className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
              >
                Next →
              </Link>
            ) : (
              <span />
            )}
          </div>
        )}
      </div>
    </main>
  );
}
