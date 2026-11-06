"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { parseListingFields, uploadListingPhotos } from "@/lib/listing-form-helpers";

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

  const uploaded = await uploadListingPhotos(supabase, user.id, formData);
  if ("error" in uploaded) {
    return { status: "error", message: uploaded.error };
  }

  const { data: listing, error } = await supabase
    .from("listings")
    .insert({
      host_id: user.id,
      ...parsed.fields,
      photos: uploaded.urls,
      sublet_rights_confirmed_at: new Date().toISOString(),
    })
    .select("id")
    .single();

  if (error || !listing) {
    return { status: "error", message: error?.message ?? "Couldn't create the listing." };
  }

  redirect(`/listings/${listing.id}`);
}
