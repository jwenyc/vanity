import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { VerifiedBadge } from "@/components/verified-badge";
import { ListingCard } from "@/components/listing-card";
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
  const { data: listings } = await supabase
    .from("listings")
    .select("*")
    .eq("host_id", id)
    .order("created_at", { ascending: false });

  const isOwnProfile = user.id === id;

  return (
    <main className="flex flex-1 flex-col px-6 py-8">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 flex items-center gap-4">
          <div className="flex h-14 w-14 flex-none items-center justify-center rounded-full bg-zinc-100 text-lg font-semibold text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400">
            {(profile.display_name || profile.email_domain).charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
              {profile.display_name || "Vanity member"}
            </h1>
            <div className="mt-1">
              <VerifiedBadge domain={profile.email_domain} />
            </div>
          </div>
        </div>

        {profile.school_or_company && (
          <p className="mb-6 text-sm text-zinc-600 dark:text-zinc-400">
            {profile.school_or_company}
          </p>
        )}

        {isOwnProfile && <EditProfileForm profile={profile} />}

        <h2 className="mb-3 text-lg font-semibold text-zinc-900 dark:text-zinc-50">Listings</h2>
        {listings && listings.length > 0 ? (
          <div className="flex flex-col gap-3">
            {listings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-zinc-400">No listings posted yet.</p>
        )}
      </div>
    </main>
  );
}
