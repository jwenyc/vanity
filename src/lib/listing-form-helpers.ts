import { randomUUID } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, LandlordAware } from "@/lib/supabase/types";
import { cleanAmenities } from "@/lib/amenities";

// Shared between the "post a sublet" and "edit listing" forms, which submit
// the same shape of data.

export interface ListingFields {
  neighborhood: string;
  price_monthly: number;
  start_date: string;
  end_date: string;
  bedrooms: number;
  bathrooms: number;
  description: string;
  landlord_aware: LandlordAware;
  amenities: string[];
}

export function parseListingFields(
  formData: FormData,
): { fields: ListingFields } | { error: string } {
  const neighborhood = String(formData.get("neighborhood") ?? "").trim();
  const priceMonthly = Number(formData.get("price_monthly"));
  const startDate = String(formData.get("start_date") ?? "");
  const endDate = String(formData.get("end_date") ?? "");
  const bedrooms = Number(formData.get("bedrooms"));
  const bathrooms = Number(formData.get("bathrooms"));
  const description = String(formData.get("description") ?? "").trim();
  const landlordAwareRaw = String(formData.get("landlord_aware") ?? "");
  const landlordAware: LandlordAware = (["yes", "no", "not_required"] as const).find(
    (v) => v === landlordAwareRaw,
  ) ?? "unspecified";

  if (!neighborhood) return { error: "Add a neighborhood." };
  if (!Number.isFinite(priceMonthly) || priceMonthly <= 0) {
    return { error: "Enter a monthly price greater than $0." };
  }
  if (!startDate || !endDate) return { error: "Add both a start and end date." };
  if (new Date(endDate) <= new Date(startDate)) {
    return { error: "End date has to be after the start date." };
  }
  if (!Number.isFinite(bedrooms) || bedrooms < 0) {
    return { error: "Enter a valid number of bedrooms." };
  }
  if (!Number.isFinite(bathrooms) || bathrooms < 0) {
    return { error: "Enter a valid number of bathrooms." };
  }
  if (!description) return { error: "Add a short description." };

  return {
    fields: {
      neighborhood,
      price_monthly: priceMonthly,
      start_date: startDate,
      end_date: endDate,
      bedrooms,
      bathrooms,
      description,
      landlord_aware: landlordAware,
      amenities: cleanAmenities(formData.getAll("amenities")),
    },
  };
}

// Uploads any newly-selected photo files under this host's own storage
// folder (the storage policies only allow writing under your own user id)
// and returns their public URLs.
export async function uploadListingPhotos(
  supabase: SupabaseClient<Database>,
  userId: string,
  formData: FormData,
): Promise<{ urls: string[] } | { error: string }> {
  const files = formData
    .getAll("photos")
    .filter((entry): entry is File => entry instanceof File && entry.size > 0);

  const urls: string[] = [];
  for (const file of files) {
    const ext = file.name.split(".").pop() || "jpg";
    const path = `${userId}/${randomUUID()}.${ext}`;
    const { error } = await supabase.storage
      .from("listing-photos")
      .upload(path, file, { contentType: file.type });

    if (error) return { error: `Photo upload failed: ${error.message}` };

    const { data } = supabase.storage.from("listing-photos").getPublicUrl(path);
    urls.push(data.publicUrl);
  }

  return { urls };
}
