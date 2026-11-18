import { Fragment } from "react";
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
import { LandingSkyline } from "@/components/landing-skyline";
import { LandingTrain } from "@/components/landing-train";
import { isPersonalEmailDomain } from "@/lib/free-email";

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <main className="relative flex flex-1 flex-col items-center justify-center overflow-hidden bg-[#fbe3d0] px-6 pb-44 pt-16 text-center md:pb-60 dark:bg-[#231a15]">
        <LandingSkyline />
        <LandingTrain />

        <div className="relative z-10 flex animate-[vanity-fade-in_500ms_ease-out] flex-col items-center motion-reduce:animate-none">
          <span className="mb-4 rounded-full border border-zinc-900/20 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-zinc-700 dark:border-white/25 dark:text-zinc-300">
            NYC · Sublets for interns and new grads
          </span>

          <h1 className="max-w-sm text-4xl font-serif font-medium tracking-tight text-zinc-900 dark:text-zinc-50">
            {"Find your sublet in NYC".split(" ").map((word, i) => (
              <Fragment key={i}>
                {i > 0 && " "}
                <span
                  className="vanity-anim inline-block"
                  style={{ animation: `vanity-word-rise 600ms ease-out ${i * 110}ms both` }}
                >
                  {word}
                </span>
              </Fragment>
            ))}
          </h1>
          <p className="mt-3 max-w-xs text-base text-zinc-700 dark:text-zinc-300">
            Any season, any internship. Sign in with your school or work email to get started.
          </p>
          <Link
            href="/login"
            className="mt-8 flex w-full max-w-xs items-center justify-center gap-2 rounded-2xl bg-accent-600 px-6 py-3.5 text-base font-semibold text-white shadow-card transition-transform hover:-translate-y-0.5 hover:bg-accent-700"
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
            className="mt-4 text-sm font-medium text-zinc-700 underline-offset-4 hover:text-zinc-900 hover:underline dark:text-zinc-300 dark:hover:text-zinc-50"
          >
            Not sure where to live? Explore neighborhoods
          </Link>
        </div>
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

  // Free addresses (Gmail, ...) are not a school or company, so they have no
  // "network" of fellow interns to show or share a link for.
  const workDomain =
    profile?.email_domain && !isPersonalEmailDomain(profile.email_domain)
      ? profile.email_domain
      : null;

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
      workDomain
        ? supabase
            .from("listings")
            .select("*, host:profiles!host_id!inner(email_domain)")
            .eq("approved", true)
            .eq("status", "active")
            .eq("host.email_domain", workDomain)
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
              href={`/listings?domain=${encodeURIComponent(workDomain ?? "")}`}
              className="text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
            >
              View all →
            </Link>
          </div>
          <p className="mb-3 text-xs text-zinc-500 dark:text-zinc-400">
            Other people at {workDomain} subletting on Vanity.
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

      {workDomain && (
        <CopyLinkCard
          heading={`Know other interns at ${getCompanyDisplayName(workDomain)}?`}
          displayUrl={`vanitysublets.com/companies/${workDomain}`}
          url={`${SITE_URL}/companies/${workDomain}`}
        />
      )}

      <div className="mx-auto mt-10 w-full max-w-md">
        <h2 className="mb-3 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
          Find your neighborhood
        </h2>
        <NeighborhoodBrowser boroughs={POPULAR_NEIGHBORHOODS_BY_BOROUGH} />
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
