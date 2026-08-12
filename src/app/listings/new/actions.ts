"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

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

  const neighborhood = String(formData.get("neighborhood") ?? "").trim();
  const priceMonthly = Number(formData.get("price_monthly"));
  const startDate = String(formData.get("start_date") ?? "");
  const endDate = String(formData.get("end_date") ?? "");
  const bedrooms = Number(formData.get("bedrooms"));
  const bathrooms = Number(formData.get("bathrooms"));
  const description = String(formData.get("description") ?? "").trim();

  if (!neighborhood) return { status: "error", message: "Add a neighborhood." };
  if (!Number.isFinite(priceMonthly) || priceMonthly <= 0) {
    return { status: "error", message: "Enter a monthly price greater than $0." };
  }
  if (!startDate || !endDate) {
    return { status: "error", message: "Add both a start and end date." };
  }
  if (new Date(endDate) <= new Date(startDate)) {
    return { status: "error", message: "End date has to be after the start date." };
  }
  if (!Number.isFinite(bedrooms) || bedrooms < 0) {
    return { status: "error", message: "Enter a valid number of bedrooms." };
  }
  if (!Number.isFinite(bathrooms) || bathrooms < 0) {
    return { status: "error", message: "Enter a valid number of bathrooms." };
  }
  if (!description) return { status: "error", message: "Add a short description." };

  // Upload any selected photos to Storage first, under this host's own
  // folder — the storage policies only allow writing under your own user id.
  const files = formData
    .getAll("photos")
    .filter((entry): entry is File => entry instanceof File && entry.size > 0);

  const photoUrls: string[] = [];
  for (const file of files) {
    const ext = file.name.split(".").pop() || "jpg";
    const path = `${user.id}/${randomUUID()}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from("listing-photos")
      .upload(path, file, { contentType: file.type });

    if (uploadError) {
      return { status: "error", message: `Photo upload failed: ${uploadError.message}` };
    }

    const { data } = supabase.storage.from("listing-photos").getPublicUrl(path);
    photoUrls.push(data.publicUrl);
  }

  const { data: listing, error } = await supabase
    .from("listings")
    .insert({
      host_id: user.id,
      neighborhood,
      price_monthly: priceMonthly,
      start_date: startDate,
      end_date: endDate,
      bedrooms,
      bathrooms,
      description,
      photos: photoUrls,
    })
    .select("id")
    .single();

  if (error || !listing) {
    return { status: "error", message: error?.message ?? "Couldn't create the listing." };
  }

  redirect(`/listings/${listing.id}`);
}
