import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { VerifiedBadge } from "@/components/verified-badge";
import { ListingCard } from "@/components/listing-card";
import { getFavoritedIds } from "@/lib/favorites";
import { StarRating } from "@/components/star-rating";
import { Avatar } from "@/components/avatar";
import { ReportButton } from "@/components/report-button";
import { EditProfileForm } from "./edit-profile-form";

export const metadata: Metadata = {
  title: "Profile — Vanity",
};

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", id).single();

  if (!profile) {
    notFound();
  }

  // RLS already does the right thing here: everyone sees this host's
  // approved listings, and the host themselves also sees their own pending
  // ones — no extra filtering needed.
  const [{ data: listings }, favoritedIds] = await Promise.all([
    supabase.from("listings").select("*").eq("host_id", id).order("created_at", { ascending: false }),
    getFavoritedIds(supabase, user.id),
  ]);

  // RLS's double-blind rule means only fully-revealed reviews (both sides
  // submitted) ever show up here, since reviewer_id never equals the
  // profile owner viewing their own page.
  const { data: reviews } = await supabase
    .from("reviews")
    .select("*")
    .eq("reviewee_id", id)
    .order("created_at", { ascending: false });

  const reviewCount = reviews?.length ?? 0;
  const averageRating =
    reviewCount > 0
      ? (reviews ?? []).reduce((sum, r) => sum + r.rating, 0) / reviewCount
      : null;

  const isOwnProfile = user.id === id;

  return (
    <main className="flex flex-1 flex-col px-6 py-8">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 flex items-center gap-4">
          <Avatar
            avatarUrl={profile.avatar_url}
            fallbackText={profile.display_name || profile.email_domain}
          />
          <div>
            <h1 className="font-serif text-xl font-medium text-zinc-900 dark:text-zinc-50">
              {profile.display_name || "Vanity member"}
            </h1>
            <div className="mt-1 flex items-center gap-2">
              <VerifiedBadge domain={profile.email_domain} />
              {averageRating !== null && (
                <span className="flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
                  <StarRating rating={averageRating} />
                  {averageRating.toFixed(1)} ({reviewCount})
                </span>
              )}
            </div>
          </div>
        </div>

        {profile.school_or_company && (
          <p className="mb-6 text-sm text-zinc-600 dark:text-zinc-400">
            {profile.school_or_company}
          </p>
        )}

        {isOwnProfile && <EditProfileForm profile={profile} />}

        {!isOwnProfile && (
          <div className="mb-6">
            <ReportButton kind="user" targetId={profile.id} label="Report this user" />
          </div>
        )}

        <h2 className="mb-3 text-lg font-semibold text-zinc-900 dark:text-zinc-50">Listings</h2>
        {listings && listings.length > 0 ? (
          <div className="flex flex-col gap-3">
            {listings.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                isFavorited={favoritedIds.has(listing.id)}
                showFavorite={!isOwnProfile}
              />
            ))}
          </div>
        ) : (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">No listings posted yet.</p>
        )}

        {reviewCount > 0 && (
          <>
            <h2 className="mb-3 mt-8 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              Reviews
            </h2>
            <div className="flex flex-col gap-3">
              {(reviews ?? []).map((review) => (
                <div
                  key={review.id}
                  className="rounded-2xl bg-white p-4 shadow-card dark:bg-zinc-900"
                >
                  <StarRating rating={review.rating} />
                  {review.body && (
                    <p className="mt-1.5 text-sm text-zinc-700 dark:text-zinc-300">
                      {review.body}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
