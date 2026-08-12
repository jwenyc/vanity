import Link from "next/link";
import type { Listing } from "@/lib/supabase/types";
import { formatBedBath, formatDateRange, formatPrice } from "@/lib/format";
import { ListingStatusBadge } from "./listing-status-badge";
import { VerifiedBadge } from "./verified-badge";

export function ListingCard({
  listing,
  hostDomain,
}: {
  listing: Listing;
  hostDomain?: string;
}) {
  const photo = listing.photos[0];

  return (
    <Link
      href={`/listings/${listing.id}`}
      className="flex gap-4 rounded-2xl border border-zinc-200 p-3 transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700"
    >
      <div className="h-20 w-20 flex-none overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-900">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- external Supabase Storage URLs
          <img src={photo} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-zinc-400">
            No photo
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-center gap-1">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate font-medium text-zinc-900 dark:text-zinc-50">
            {listing.neighborhood}
          </span>
          <ListingStatusBadge approved={listing.approved} status={listing.status} />
        </div>
        <span className="text-sm text-zinc-500 dark:text-zinc-400">
          {formatPrice(listing.price_monthly)} · {formatBedBath(listing.bedrooms, listing.bathrooms)}
        </span>
        <span className="text-sm text-zinc-400 dark:text-zinc-500">
          {formatDateRange(listing.start_date, listing.end_date)}
        </span>
        {hostDomain && (
          <div className="mt-0.5">
            <VerifiedBadge domain={hostDomain} />
          </div>
        )}
      </div>
    </Link>
  );
}
