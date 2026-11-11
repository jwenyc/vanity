import Link from "next/link";
import type { Listing } from "@/lib/supabase/types";
import { formatBedBath, formatDateRange, formatPrice } from "@/lib/format";
import { ListingStatusBadge } from "./listing-status-badge";
import { VerifiedBadge } from "./verified-badge";
import { FavoriteButton } from "./favorite-button";
import { AmenityTags } from "./amenity-display";

export function ListingCard({
  listing,
  hostDomain,
  isFavorited = false,
  showFavorite = true,
}: {
  listing: Listing;
  hostDomain?: string;
  isFavorited?: boolean;
  /** Hidden on pages where favoriting doesn't make sense, e.g. a host
   * looking at their own listings. */
  showFavorite?: boolean;
}) {
  const photo = listing.photos[0];

  return (
    <div className="relative overflow-hidden rounded-2xl bg-white shadow-card transition-transform hover:-translate-y-0.5 dark:bg-zinc-900">
      <Link href={`/listings/${listing.id}`} className="block">
        <div className="relative h-40 w-full">
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element -- external Supabase Storage URLs
            <img src={photo} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="relative h-full w-full overflow-hidden bg-gradient-to-br from-accent-600 via-accent-500 to-accent-300">
              <svg
                viewBox="0 0 400 160"
                className="absolute inset-0 h-full w-full opacity-30"
                aria-hidden="true"
              >
                <rect x="40" y="30" width="70" height="130" fill="#fff8f3" />
                <rect x="130" y="58" width="55" height="102" fill="#fff8f3" />
                <rect x="205" y="12" width="80" height="148" fill="#fff8f3" />
                <rect x="305" y="70" width="60" height="90" fill="#fff8f3" />
              </svg>
            </div>
          )}
          <span className="absolute left-3 top-3">
            <ListingStatusBadge approved={listing.approved} status={listing.status} onPhoto />
          </span>
          <span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-accent-800 dark:bg-zinc-950/90 dark:text-accent-100">
            {formatPrice(listing.price_monthly)}
          </span>
        </div>

        <div className="flex flex-col gap-2.5 p-4">
          <span className="truncate font-serif text-lg font-medium text-zinc-900 dark:text-zinc-50">
            {listing.neighborhood}
          </span>

          <div className="flex items-center gap-3.5 text-sm text-zinc-500 dark:text-zinc-400">
            <span className="flex items-center gap-1.5">
              <svg
                viewBox="0 0 24 24"
                className="h-3.5 w-3.5 flex-none"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 18v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6" />
                <path d="M3 18h18M5 10V7a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v3" />
              </svg>
              {formatBedBath(listing.bedrooms, listing.bathrooms)}
            </span>
            <span className="flex min-w-0 items-center gap-1.5">
              <svg
                viewBox="0 0 24 24"
                className="h-3.5 w-3.5 flex-none"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="5" width="18" height="16" rx="2" />
                <path d="M8 3v4M16 3v4M3 10h18" />
              </svg>
              <span className="truncate">{formatDateRange(listing.start_date, listing.end_date)}</span>
            </span>
          </div>

          <AmenityTags amenities={listing.amenities} />

          {hostDomain && <VerifiedBadge domain={hostDomain} />}
        </div>
      </Link>

      {showFavorite && (
        <div className="absolute right-3 top-3">
          <FavoriteButton listingId={listing.id} initialFavorited={isFavorited} />
        </div>
      )}
    </div>
  );
}
