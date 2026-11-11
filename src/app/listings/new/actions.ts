"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { parseListingFields } from "@/lib/listing-form-helpers";
import { parsePhotoUrls } from "@/lib/listing-photos";
import { notifyNewListingForReview } from "@/lib/notifications";

export interface CreateListingState {
  status: "idle" | "error";
  message?: string;
}

export async function createListing(
  _prevState: CreateListingState,
  formData: FormData,
): Promise<CreateListingState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { status: "error", message: "Your session expired — sign in again." };
  }

  const parsed = parseListingFields(formData);
  if ("error" in parsed) {
    return { status: "error", message: parsed.error };
  }

  if (formData.get("confirm_sublet_rights") !== "on") {
    return {
      status: "error",
      message: "Please confirm you're responsible for being allowed to sublet this place.",
    };
  }

  // Photos are uploaded by the browser as they are picked; the form sends the
  // finished URLs in display order.
  const photos = parsePhotoUrls(formData, user.id);
  if ("error" in photos) {
    return { status: "error", message: photos.error };
  }

  const { data: listing, error } = await supabase
    .from("listings")
    .insert({
      host_id: user.id,
      ...parsed.fields,
      photos: photos.urls,
      sublet_rights_confirmed_at: new Date().toISOString(),
    })
    .select("id")
    .single();

  if (error || !listing) {
    return { status: "error", message: error?.message ?? "Couldn't create the listing." };
  }

  // Awaited (not fire-and-forget) because redirect() ends the request
  // immediately and a pending email could be cut off. The send helper never
  // throws, so this can't block the listing from being created.
  await notifyNewListingForReview(supabase, listing.id);

  redirect(`/listings/${listing.id}`);
}
