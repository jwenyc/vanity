"use server";

import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Finds the renter's existing conversation about this listing, or starts a
// new one, then drops them straight into it. Only a renter can start a
// thread — a host replies inside one instead of starting their own.
export async function startThread(listingId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: listing } = await supabase
    .from("listings")
    .select("host_id")
    .eq("id", listingId)
    .single();

  if (!listing) {
    notFound();
  }

  if (listing.host_id === user.id) {
    // Can't message yourself about your own listing.
    redirect(`/listings/${listingId}`);
  }

  const { data: existing } = await supabase
    .from("message_threads")
    .select("id")
    .eq("listing_id", listingId)
    .eq("renter_id", user.id)
    .maybeSingle();

  if (existing) {
    redirect(`/messages/${existing.id}`);
  }

  const { data: thread } = await supabase
    .from("message_threads")
    .insert({ listing_id: listingId, renter_id: user.id, host_id: listing.host_id })
    .select("id")
    .single();

  if (!thread) {
    redirect(`/listings/${listingId}`);
  }

  redirect(`/messages/${thread.id}`);
}
