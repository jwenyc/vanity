// Shared rules for listing photos. Pure functions only, so both the browser
// uploader and the server actions can import this.

export const MAX_LISTING_PHOTOS = 12;
export const LISTING_PHOTO_BUCKET = "listing-photos";

// The only place a listing photo URL is allowed to point: this host's own
// folder in the photo bucket. The browser uploads files there itself and sends
// back just the URLs, so the server checks every URL before trusting it.
export function listingPhotoUrlPrefix(userId: string): string {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${LISTING_PHOTO_BUCKET}/${userId}/`;
}

// "https://.../object/public/listing-photos/<user>/<file>" -> "<user>/<file>"
export function storagePathFromUrl(url: string): string | null {
  const marker = `/object/public/${LISTING_PHOTO_BUCKET}/`;
  const at = url.indexOf(marker);
  if (at === -1) return null;
  try {
    return decodeURIComponent(url.slice(at + marker.length).split("?")[0]);
  } catch {
    return null;
  }
}

// Reads the ordered photo_urls the uploader submits. Order is the display
// order (first = cover). Rejects anything that is not one of this host's own
// uploaded photos, so a crafted request cannot attach arbitrary images.
export function parsePhotoUrls(
  formData: FormData,
  userId: string,
): { urls: string[] } | { error: string } {
  const prefix = listingPhotoUrlPrefix(userId);
  const seen = new Set<string>();
  const urls: string[] = [];

  for (const entry of formData.getAll("photo_urls")) {
    if (typeof entry !== "string") continue;
    const url = entry.trim();
    if (!url || seen.has(url)) continue;
    if (!url.startsWith(prefix) || url.includes("..")) {
      return { error: "One of the photos couldn't be verified. Remove it and add it again." };
    }
    seen.add(url);
    urls.push(url);
  }

  if (urls.length > MAX_LISTING_PHOTOS) {
    return { error: `You can add up to ${MAX_LISTING_PHOTOS} photos.` };
  }
  return { urls };
}
