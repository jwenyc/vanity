import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { VerifiedBadge } from "@/components/verified-badge";
import { ListingCard } from "@/components/listing-card";
import { getThreadReadInfo } from "@/lib/unread-messages";
import { getFavoritedIds } from "@/lib/favorites";
import { POPULAR_NEIGHBORHOODS_BY_BOROUGH } from "@/lib/nyc-neighborhoods";
import { getCompanyDisplayName } from "@/lib/company-domains";
import { NeighborhoodBrowser } from "@/components/neighborhood-browser";
import { CopyLinkCard } from "@/components/copy-link-card";
import { SITE_URL } from "@/lib/site";

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <main className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-6 py-16 text-center">
        <Image
          src="https://images.unsplash.com/photo-1767749505538-23e71d1af2c5?q=80&w=1600&auto=format&fit=crop"
          alt="New York City skyline at sunset with the Empire State Building"
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#140f0c]/90 via-[#140f0c]/45 to-[#140f0c]/10" />

        <div className="relative z-10 flex flex-col items-center">
          <span className="mb-4 rounded-full border border-white/30 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-zinc-100">
            NYC · Summer sublets
          </span>

          <h1 className="max-w-sm text-4xl font-serif font-medium tracking-tight text-white">
            Find your summer sublet in NYC
          </h1>
          <p className="mt-3 max-w-xs text-base text-zinc-200">
            Built for interns and new grads. Sign in with your school or work
            email to get started.
          </p>
          <Link
            href="/login"
            className="mt-8 flex w-full max-w-xs items-center justify-center gap-2 rounded-2xl bg-zinc-50 px-6 py-3.5 text-base font-semibold text-accent-700 shadow-card transition-transform hover:-translate-y-0.5"
          >
            Sign in to browse
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
          <Link
            href="/neighborhoods"
            className="mt-4 text-sm font-medium text-white/90 underline-offset-4 hover:text-white hover:underline"
          >
            Not sure where to live? Explore neighborhoods
          </Link>
        </div>

        <a
          href="https://unsplash.com/photos/new-york-city-skyline-at-sunset-with-empire-state-building-Zmod14qJWws"
          target="_blank"
          rel="noopener noreferrer"
          className="absolute bottom-2 right-3 z-10 text-[11px] text-white/60 hover:text-white/90"
        >
          Photo by Yilei (Jerry) Bao / Unsplash
        </a>
      </main>
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("email_domain")
    .eq("id", user.id)
    .single();

  // A small taste of the marketplace right on the homepage, rather than a
  // dead end with just a button on it.
  const { data: recentListings } = await supabase
    .from("listings")
    .select("*, host:profiles!host_id!inner(email_domain)")
    .eq("approved", true)
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .limit(4);

  const [threadReadInfo, { count: pendingCount }, { data: networkListings }, favoritedIds] =
    await Promise.all([
      getThreadReadInfo(supabase, user.id),
      supabase
        .from("listings")
        .select("id", { count: "exact", head: true })
        .eq("host_id", user.id)
        .eq("approved", false),
      // Listings from other people at the same company/school — the actual
      // differentiator, so it's worth surfacing before the generic feed.
      profile?.email_domain
        ? supabase
            .from("listings")
            .select("*, host:profiles!host_id!inner(email_domain)")
            .eq("approved", true)
            .eq("status", "active")
            .eq("host.email_domain", profile.email_domain)
            .neq("host_id", user.id)
            .order("created_at", { ascending: false })
            .limit(4)
        : Promise.resolve({ data: null }),
      getFavoritedIds(supabase, user.id),
    ]);
  const unreadCount = threadReadInfo.filter((t) => t.unread).length;

  return (
    <main className="flex flex-1 flex-col px-6 py-10">
      <div className="mx-auto flex w-full max-w-md flex-col items-center text-center">
        <h1 className="text-2xl font-serif font-medium tracking-tight text-zinc-900 dark:text-zinc-50">
          You&apos;re in.
        </h1>
        {profile?.email_domain && (
          <div className="mt-3">
            <VerifiedBadge domain={profile.email_domain} />
          </div>
        )}
        <Link
          href="/discover"
          className="mt-8 w-full max-w-xs rounded-xl bg-accent-600 px-4 py-3 text-base font-semibold text-white transition-colors hover:bg-accent-700"
        >
          Discover sublets
        </Link>
        <Link
          href="/listings"
          className="mt-3 w-full max-w-xs rounded-xl border border-zinc-300 px-4 py-3 text-base font-semibold text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
        >
          Browse with filters
        </Link>
        <Link
          href="/listings/new"
          className="mt-3 w-full max-w-xs rounded-xl border border-zinc-300 px-4 py-3 text-base font-semibold text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
        >
          Post a sublet
        </Link>
      </div>

      {(unreadCount > 0 || !!pendingCount) && (
        <div className="mx-auto mt-10 flex w-full max-w-md flex-col gap-2">
          {unreadCount > 0 && (
            <Link
              href="/messages"
              className="flex items-center justify-between rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm dark:border-blue-500/30 dark:bg-blue-500/10"
            >
              <span className="font-medium text-blue-900 dark:text-blue-300">
                {unreadCount} new message{unreadCount === 1 ? "" : "s"}
              </span>
              <span className="text-blue-700 dark:text-blue-400">View →</span>
            </Link>
          )}
          {!!pendingCount && (
            <Link
              href="/listings/mine"
              className="flex items-center justify-between rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm dark:border-amber-500/30 dark:bg-amber-500/10"
            >
              <span className="font-medium text-amber-900 dark:text-amber-300">
                {pendingCount} listing{pendingCount === 1 ? "" : "s"} pending review
              </span>
              <span className="text-amber-700 dark:text-amber-400">View →</span>
            </Link>
          )}
        </div>
      )}

      {networkListings && networkListings.length > 0 && (
        <div className="mx-auto mt-10 w-full max-w-md">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
              From your network
            </h2>
            <Link
              href={`/listings?domain=${encodeURIComponent(profile?.email_domain ?? "")}`}
              className="text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
            >
              View all →
            </Link>
          </div>
          <p className="mb-3 text-xs text-zinc-500 dark:text-zinc-400">
            Other people at {profile?.email_domain} subletting on Vanity.
          </p>
          <div className="flex flex-col gap-3">
            {networkListings.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                hostDomain={listing.host.email_domain}
                isFavorited={favoritedIds.has(listing.id)}
              />
            ))}
          </div>
        </div>
      )}

      {profile?.email_domain && (
        <CopyLinkCard
          heading={`Know other interns at ${getCompanyDisplayName(profile.email_domain)}?`}
          displayUrl={`vanitysublets.com/companies/${profile.email_domain}`}
          url={`${SITE_URL}/companies/${profile.email_domain}`}
        />
      )}

      <div className="mx-auto mt-10 w-full max-w-md">
        <h2 className="mb-3 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
          Browse by neighborhood
        </h2>
        <NeighborhoodBrowser boroughs={POPULAR_NEIGHBORHOODS_BY_BOROUGH} />
        <Link
          href="/neighborhoods"
          className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3 shadow-card transition-colors hover:bg-zinc-50 dark:bg-zinc-900 dark:hover:bg-zinc-800"
        >
          <span>
            <span className="block text-sm font-semibold text-zinc-900 dark:text-zinc-50">
              Not sure where to live?
            </span>
            <span className="block text-xs text-zinc-500 dark:text-zinc-400">
              Read a quick guide to each neighborhood: the vibe, the trains, the commute.
            </span>
          </span>
          <span aria-hidden="true" className="text-zinc-400">
            &rsaquo;
          </span>
        </Link>
      </div>

      {recentListings && recentListings.length > 0 && (
        <div className="mx-auto mt-10 w-full max-w-md">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
              Recently listed
            </h2>
            <Link
              href="/listings"
              className="text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
            >
              View all →
            </Link>
          </div>
          <div className="flex flex-col gap-3">
            {recentListings.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                hostDomain={listing.host.email_domain}
                isFavorited={favoritedIds.has(listing.id)}
              />
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
