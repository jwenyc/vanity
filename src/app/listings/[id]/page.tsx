import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { VerifiedBadge } from "@/components/verified-badge";
import { Avatar } from "@/components/avatar";
import { ListingStatusBadge } from "@/components/listing-status-badge";
import { ReportButton } from "@/components/report-button";
import { SafetyNotice } from "@/components/safety-notice";
import { LANDLORD_AWARE_BADGE } from "@/lib/landlord-aware";
import { AmenityList } from "@/components/amenity-display";
import { ShareListingButton } from "@/components/share-listing-button";
import { getListingViewCount, recordListingView } from "@/lib/listing-views";
import { formatBedBath, formatDateRange, formatPrice } from "@/lib/format";
import { getGuideByName, guidePath } from "@/lib/neighborhood-guides";
import { startThread } from "./actions";
import { ListingStatusControl } from "./listing-status-control";
import { DeleteListingButton } from "./delete-listing-button";

// Dynamic per-listing metadata — without this, every shared listing link
// unfurls (on Facebook, iMessage, Slack, ...) with the same generic site
// title/description/image regardless of which listing it actually is.
// Reuses the same Supabase client/RLS as the page itself, so a signed-out
// visitor's preview here matches exactly what they'll actually see: only
// approved, active listings resolve; anything else just falls back to the
// generic title below.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const supabase = await createClient();
  const { data: listing } = await supabase
    .from("listings")
    .select("neighborhood, price_monthly, bedrooms, bathrooms, start_date, end_date, photos")
    .eq("id", id)
    .maybeSingle();

  if (!listing) {
    return { title: "Listing — Vanity" };
  }

  const title = `${formatPrice(listing.price_monthly)} · ${formatBedBath(listing.bedrooms, listing.bathrooms)} in ${listing.neighborhood} — Vanity`;
  const description = `${formatDateRange(listing.start_date, listing.end_date)} sublet in ${listing.neighborhood}, NYC. Verified via school or work email on Vanity.`;
  const photo = listing.photos[0];

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      // Next.js replaces the whole openGraph object per route rather than
      // merging keys with the root layout's — url/siteName/type have to be
      // restated here or they silently disappear from the shared preview.
      url: `https://vanitysublets.com/listings/${id}`,
      siteName: "Vanity",
      type: "website",
      images: photo ? [{ url: photo, alt: title }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: photo ? [photo] : undefined,
    },
  };
}

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // RLS already limits this to: approved listings, or ones you host yourself.
  const { data: listing } = await supabase.from("listings").select("*").eq("id", id).single();

  if (!listing) {
    notFound();
  }

  const { data: host } = await supabase
    .from("profiles")
    .select("email_domain, display_name, avatar_url")
    .eq("id", listing.host_id)
    .single();

  const isOwnListing = user?.id === listing.host_id;

  if (user && !isOwnListing) {
    // Fire and forget — recording a view shouldn't block rendering, and the
    // (listing_id, viewer_id) primary key makes a repeat visit a no-op.
    void recordListingView(supabase, listing.id, user.id);
  }

  const viewCount = isOwnListing ? await getListingViewCount(supabase, listing.id) : null;

  return (
    <main className="flex flex-1 flex-col px-6 py-8">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-4 flex items-center justify-between">
          {isOwnListing ? (
            <Link
              href="/listings/mine"
              className="text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
            >
              ← Back to my listings
            </Link>
          ) : (
            <span />
          )}
          <ShareListingButton
            url={`https://vanitysublets.com/listings/${listing.id}`}
            title={`${listing.neighborhood} sublet on Vanity`}
          />
        </div>

        <div className="mb-4 grid grid-cols-2 gap-2">
          {listing.photos.length > 0 ? (
            listing.photos.slice(0, 4).map((url) => (
              // eslint-disable-next-line @next/next/no-img-element -- external Supabase Storage URLs
              <img
                key={url}
                src={url}
                alt=""
                className="aspect-square w-full rounded-xl object-cover shadow-card"
              />
            ))
          ) : (
            <div className="relative col-span-2 aspect-video w-full overflow-hidden rounded-2xl bg-gradient-to-br from-accent-600 via-accent-500 to-accent-300 shadow-card">
              <svg
                viewBox="0 0 400 200"
                className="absolute inset-0 h-full w-full opacity-30"
                aria-hidden="true"
              >
                <rect x="40" y="40" width="70" height="160" fill="#fff8f3" />
                <rect x="130" y="72" width="55" height="128" fill="#fff8f3" />
                <rect x="205" y="16" width="80" height="184" fill="#fff8f3" />
                <rect x="305" y="88" width="60" height="112" fill="#fff8f3" />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-sm font-medium text-white/90">
                No photos yet
              </span>
            </div>
          )}
        </div>

        <div className="flex items-start justify-between gap-3">
          <h1 className="text-2xl font-serif font-medium tracking-tight text-zinc-900 dark:text-zinc-50">
            {listing.neighborhood}
          </h1>
          <ListingStatusBadge approved={listing.approved} status={listing.status} />
        </div>

        <p className="mt-1 text-lg text-zinc-700 dark:text-zinc-300">
          {formatPrice(listing.price_monthly)}
        </p>
        {getGuideByName(listing.neighborhood) && (
          <Link
            href={guidePath(listing.neighborhood)}
            className="mt-1 inline-block text-sm font-medium text-accent-600 underline-offset-2 hover:underline dark:text-accent-700"
          >
            About {listing.neighborhood} &rsaquo;
          </Link>
        )}
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          {formatBedBath(listing.bedrooms, listing.bathrooms)} ·{" "}
          {formatDateRange(listing.start_date, listing.end_date)}
        </p>

        {LANDLORD_AWARE_BADGE[listing.landlord_aware] && (
          <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
            {LANDLORD_AWARE_BADGE[listing.landlord_aware]}
          </p>
        )}

        {viewCount !== null && (
          <p className="mt-2 flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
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
              <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            {viewCount === 1 ? "1 person has viewed this" : `${viewCount} people have viewed this`}
          </p>
        )}

        {host?.email_domain && (
          <Link href={`/profile/${listing.host_id}`} className="mt-4 flex items-center gap-2">
            <Avatar
              avatarUrl={host.avatar_url}
              fallbackText={host.display_name || host.email_domain}
              size="sm"
            />
            <VerifiedBadge domain={host.email_domain} />
          </Link>
        )}

        <p className="mt-6 whitespace-pre-wrap text-base text-zinc-700 dark:text-zinc-300">
          {listing.description}
        </p>

        <AmenityList amenities={listing.amenities} />

        {!user && (
          <div className="mt-6 flex flex-col items-center gap-3 rounded-2xl bg-white p-5 text-center shadow-card dark:bg-zinc-900">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Sign in with your school or work email to message the host, make an offer, and see
              who&apos;s hosting.
            </p>
            <Link
              href={`/login?next=${encodeURIComponent(`/listings/${listing.id}`)}`}
              className="w-full rounded-xl bg-accent-600 px-4 py-3 text-base font-semibold text-white transition-colors hover:bg-accent-700 sm:w-auto sm:px-8"
            >
              Sign in to Vanity
            </Link>
          </div>
        )}

        {user && !isOwnListing && (
          <div className="mt-6 flex gap-3">
            <form action={startThread.bind(null, listing.id)} className="flex-1">
              <button
                type="submit"
                className="w-full rounded-xl bg-accent-600 px-4 py-3 text-base font-semibold text-white transition-colors hover:bg-accent-700"
              >
                Message host
              </button>
            </form>
            {listing.status === "active" && (
              <form action={startThread.bind(null, listing.id)} className="flex-1">
                <button
                  type="submit"
                  className="w-full rounded-xl border border-zinc-300 px-4 py-3 text-base font-semibold text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
                >
                  Make an offer
                </button>
              </form>
            )}
          </div>
        )}

        {user && !isOwnListing && (
          <div className="mt-3">
            <ReportButton kind="listing" targetId={listing.id} label="Report this listing" />
          </div>
        )}

        {user && !isOwnListing && (
          <div className="mt-4">
            <SafetyNotice />
          </div>
        )}

        {isOwnListing && !listing.approved && (
          <p className="mt-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">
            This listing is waiting on manual review before it shows up in search. Until it’s approved, the link won’t work for friends. We’ll email you as soon as it’s live.
          </p>
        )}

        {isOwnListing && (
          <div className="mt-6 flex flex-col gap-4 rounded-2xl bg-white p-4 shadow-card dark:bg-zinc-900">
            <ListingStatusControl listingId={listing.id} status={listing.status} />
            <div className="flex items-center justify-between">
              <Link
                href={`/listings/${listing.id}/edit`}
                className="text-sm font-medium text-zinc-700 hover:underline dark:text-zinc-300"
              >
                Edit listing
              </Link>
              <DeleteListingButton listingId={listing.id} />
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
