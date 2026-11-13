"use server";

import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { parseListingFields } from "@/lib/listing-form-helpers";
import {
  LISTING_PHOTO_BUCKET,
  parsePhotoUrls,
  pathsWithThumbnails,
  storagePathFromUrl,
} from "@/lib/listing-photos";
import type { Listing } from "@/lib/supabase/types";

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

export interface UpdateListingState {
  status: "idle" | "error";
  message?: string;
}

export async function updateListing(
  listingId: string,
  _prevState: UpdateListingState,
  formData: FormData,
): Promise<UpdateListingState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { status: "error", message: "Your session expired — sign in again." };
  }

  const { data: listing } = await supabase
    .from("listings")
    .select("host_id, photos")
    .eq("id", listingId)
    .single();

  if (!listing) notFound();
  if (listing.host_id !== user.id) {
    return { status: "error", message: "You don't have permission to edit this listing." };
  }

  const parsed = parseListingFields(formData);
  if ("error" in parsed) {
    return { status: "error", message: parsed.error };
  }

  // The uploader submits the complete, ordered photo list (kept and newly
  // added alike), so the saved list simply becomes that list.
  const photos = parsePhotoUrls(formData, user.id);
  if ("error" in photos) {
    return { status: "error", message: photos.error };
  }

  const { error } = await supabase
    .from("listings")
    .update({
      ...parsed.fields,
      photos: photos.urls,
    })
    .eq("id", listingId);

  if (error) {
    return { status: "error", message: error.message };
  }

  // Best-effort tidy-up so removed photos do not sit in storage forever
  // (storage space is limited). Only ever this host's own files.
  const kept = new Set(photos.urls);
  const removedPaths = listing.photos
    .filter((url) => !kept.has(url))
    .map(storagePathFromUrl)
    .filter((path): path is string => !!path && path.startsWith(`${user.id}/`));
  if (removedPaths.length > 0) {
    await supabase.storage
      .from(LISTING_PHOTO_BUCKET)
      .remove(pathsWithThumbnails(removedPaths));
  }

  redirect(`/listings/${listingId}`);
}

// Only touches `status` (active/booked/expired) — never `approved`, which
// stays gated by the guard_listing_approval trigger regardless.
export async function setListingStatus(listingId: string, status: Listing["status"]) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: listing } = await supabase
    .from("listings")
    .select("host_id")
    .eq("id", listingId)
    .single();

  if (!listing || listing.host_id !== user.id) {
    redirect(`/listings/${listingId}`);
  }

  await supabase.from("listings").update({ status }).eq("id", listingId);

  revalidatePath(`/listings/${listingId}`);
  revalidatePath("/listings/mine");
  revalidatePath("/listings");
}

export async function deleteListing(listingId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: listing } = await supabase
    .from("listings")
    .select("host_id")
    .eq("id", listingId)
    .single();

  if (!listing || listing.host_id !== user.id) {
    redirect(`/listings/${listingId}`);
  }

  // Cascades to delete any message threads/messages about this listing too
  // (see supabase/schema.sql — listing_id references ... on delete cascade).
  await supabase.from("listings").delete().eq("id", listingId);

  redirect("/listings/mine");
}
