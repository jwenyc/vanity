import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ListingCard } from "@/components/listing-card";
import { getCompanyDisplayName } from "@/lib/company-domains";
import { getFavoritedIds } from "@/lib/favorites";
import { isPersonalEmailDomain } from "@/lib/free-email";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ domain: string }>;
}): Promise<Metadata> {
  const { domain } = await params;
  const companyName = getCompanyDisplayName(domain);
  return {
    title: `NYC Sublets for ${companyName} Interns`,
    description: `Find or list a sublet with fellow ${companyName} interns and employees doing summer internships in NYC — verified by your @${domain.toLowerCase()} email.`,
  };
}

export default async function CompanyLandingPage({
  params,
}: {
  params: Promise<{ domain: string }>;
}) {
  const { domain: rawDomain } = await params;
  const domain = rawDomain.toLowerCase();
  // Gmail and friends are not a school or company, so there is no page for them.
  if (isPersonalEmailDomain(domain)) notFound();
  const companyName = getCompanyDisplayName(domain);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const [{ data: listings }, { data: myProfile }, favoritedIds] = await Promise.all([
      supabase
        .from("listings")
        .select("*, host:profiles!host_id!inner(email_domain)")
        .eq("approved", true)
        .eq("status", "active")
        .eq("host.email_domain", domain)
        .order("created_at", { ascending: false })
        .limit(12),
      supabase.from("profiles").select("email_domain").eq("id", user.id).single(),
      getFavoritedIds(supabase, user.id),
    ]);

    const isMyCompany = myProfile?.email_domain === domain;

    return (
      <main className="flex flex-1 flex-col px-6 py-10">
        <div className="mx-auto w-full max-w-md">
          <h1 className="text-2xl font-serif font-medium tracking-tight text-zinc-900 dark:text-zinc-50">
            NYC sublets for {companyName} interns
          </h1>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
            Listings from people at @{domain}.
          </p>

          {!isMyCompany && myProfile?.email_domain && (
            <p className="mt-2 rounded-xl bg-zinc-50 px-3 py-2 text-xs text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400">
              You&apos;re signed in with @{myProfile.email_domain} — you can still browse{" "}
              {companyName}&apos;s listings here, or head to{" "}
              <Link href="/listings" className="underline hover:text-zinc-700 dark:hover:text-zinc-300">
                Browse
              </Link>{" "}
              for everything.
            </p>
          )}

          <div className="mt-6 flex gap-3">
            <Link
              href="/listings/new"
              className="rounded-xl bg-accent-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-700"
            >
              Post a sublet
            </Link>
            <Link
              href={`/listings?domain=${encodeURIComponent(domain)}`}
              className="rounded-xl border border-zinc-300 px-4 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
            >
              Full search & filters
            </Link>
          </div>

          {listings && listings.length > 0 ? (
            <div className="mt-8 flex flex-col gap-3">
              {listings.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  hostDomain={listing.host.email_domain}
                  isFavorited={favoritedIds.has(listing.id)}
                />
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-dashed border-zinc-300 px-6 py-12 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
              No listings from {companyName} yet — be the first to post one.
            </div>
          )}
        </div>
      </main>
    );
  }

  // Signed out: a public, shareable pitch page. Only a teaser count is
  // shown (via a security-definer RPC) — full listing details still
  // require signing in, same as the rest of the app.
  const { data: count } = await supabase.rpc("count_active_listings_for_domain", {
    target_domain: domain,
  });

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
      <div className="w-full max-w-sm">
        <h1 className="text-3xl font-serif font-medium tracking-tight text-zinc-900 dark:text-zinc-50">
          NYC sublets for {companyName} interns
        </h1>
        <p className="mt-3 text-base text-zinc-500 dark:text-zinc-400">
          Vanity connects {companyName} interns with sublets from people at your own company —
          verified by your @{domain} email, with in-app messaging so no one shares their real
          contact info.
        </p>

        {!!count && count > 0 && (
          <p className="mt-4 text-sm font-medium text-zinc-700 dark:text-zinc-300">
            {count} active listing{count === 1 ? "" : "s"} available right now.
          </p>
        )}

        <Link
          href={`/login?next=${encodeURIComponent(`/companies/${domain}`)}`}
          className="mt-8 inline-block w-full rounded-xl bg-accent-600 px-4 py-3 text-base font-semibold text-white transition-colors hover:bg-accent-700"
        >
          Sign in with your @{domain} email
        </Link>
      </div>
    </main>
  );
}
