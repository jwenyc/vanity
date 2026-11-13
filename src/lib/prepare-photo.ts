// Browser-only: uses the DOM image and canvas APIs.

// Storage accepts these types up to 5 MB (see the bucket settings in
// supabase/schema.sql); anything else gets converted to JPEG first.
const DIRECT_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const MAX_BYTES = 5 * 1024 * 1024;
const MAX_EDGE = 2000;
// Cards are at most about 450 CSS pixels wide, so 960 stays sharp on 2x phones.
const THUMB_EDGE = 960;

const EXT_FOR_TYPE: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

function drawJpeg(img: HTMLImageElement, maxEdge: number, quality: number): Promise<Blob | null> {
  const scale = Math.min(1, maxEdge / Math.max(img.naturalWidth, img.naturalHeight));
  const width = Math.max(1, Math.round(img.naturalWidth * scale));
  const height = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) return Promise.resolve(null);
  // A white backdrop so transparent PNGs do not turn black as JPEGs.
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);
  context.drawImage(img, 0, 0, width, height);
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
}

// Shrinks big phone photos before they are uploaded. That keeps them under the
// 5 MB storage limit, makes uploads fast on mobile data, and saves storage
// space. It also makes a small copy (thumb) for cards. If the browser cannot
// decode the file, a normal image type under the limit is uploaded as it is,
// without a small copy.
export async function prepareListingPhoto(
  file: File,
): Promise<{ blob: Blob; ext: string; type: string; thumb?: Blob }> {
  try {
    const objectUrl = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = objectUrl;
      await img.decode();

      const blob = await drawJpeg(img, MAX_EDGE, 0.85);
      if (!blob) throw new Error("Could not encode");
      const thumb = await drawJpeg(img, THUMB_EDGE, 0.8);
      return { blob, ext: "jpg", type: "image/jpeg", thumb: thumb ?? undefined };
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  } catch {
    if (DIRECT_TYPES.has(file.type) && file.size <= MAX_BYTES) {
      return { blob: file, ext: EXT_FOR_TYPE[file.type], type: file.type };
    }
    throw new Error("Couldn't read that photo. Try a JPG or PNG.");
  }
}
