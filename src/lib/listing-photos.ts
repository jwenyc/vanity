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

// Every photo the uploader saves also gets a small sibling file, named by
// adding "-thumb" before the extension ("abc.jpg" -> "abc-thumb.jpg"). Cards
// and the swipe deck show the small one so phones are not downloading
// 2000px images for a 400px card. Photos uploaded before this existed have no
// sibling; <PhotoImage> falls back to the original when the small one is
// missing.
export const THUMB_SUFFIX = "-thumb";

export function thumbnailUrl(url: string): string {
  const match = /^(.*)\.jpg(\?.*)?$/i.exec(url);
  if (!match || match[1].endsWith(THUMB_SUFFIX)) return url;
  return `${match[1]}${THUMB_SUFFIX}.jpg${match[2] ?? ""}`;
}

// "<user>/abc.jpg" -> "<user>/abc-thumb.jpg" (undefined for non-JPEGs).
export function thumbnailPath(path: string): string | undefined {
  const match = /^(.*)\.jpg$/i.exec(path);
  if (!match || match[1].endsWith(THUMB_SUFFIX)) return undefined;
  return `${match[1]}${THUMB_SUFFIX}.jpg`;
}

// Storage paths to delete when a photo is removed: the photo plus its small
// copy, when it has one.
export function pathsWithThumbnails(paths: string[]): string[] {
  return paths.flatMap((path) => {
    const thumb = thumbnailPath(path);
    return thumb ? [path, thumb] : [path];
  });
}
