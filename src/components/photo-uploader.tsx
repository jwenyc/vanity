"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { prepareListingPhoto } from "@/lib/prepare-photo";
import {
  LISTING_PHOTO_BUCKET,
  MAX_LISTING_PHOTOS,
  pathsWithThumbnails,
  storagePathFromUrl,
  thumbnailPath,
} from "@/lib/listing-photos";

type PhotoItem = {
  id: string;
  /** What the tile shows: the saved URL, or a local preview while uploading. */
  src: string;
  /** The saved public URL, once the photo is stored. */
  url: string | null;
  status: "uploading" | "done" | "error";
  error?: string;
  /** The original file, kept so a failed upload can be retried. */
  file?: File;
  /** True when src is a temporary object URL that must be released. */
  local?: boolean;
};

function GripIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
      <circle cx="9" cy="6" r="1.6" />
      <circle cx="15" cy="6" r="1.6" />
      <circle cx="9" cy="12" r="1.6" />
      <circle cx="15" cy="12" r="1.6" />
      <circle cx="9" cy="18" r="1.6" />
      <circle cx="15" cy="18" r="1.6" />
    </svg>
  );
}

function Arrow({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-3.5 w-3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={direction === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
    </svg>
  );
}

const tileButton =
  "flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-zinc-900 shadow-sm transition-colors hover:bg-white";

// Photo picker for the listing forms: previews, drag (or arrow) reordering, a
// cover photo, and remove. Photos upload to storage straight from the browser
// as soon as they are picked; the form submits only the finished URLs, in
// order, as hidden photo_urls fields. The first photo is the cover.
export function PhotoUploader({
  initialUrls = [],
  onBlockedChange,
}: {
  initialUrls?: string[];
  /** True while a photo is still uploading or has failed, so the form can hold off saving. */
  onBlockedChange?: (blocked: boolean) => void;
}) {
  const [items, setItems] = useState<PhotoItem[]>(() =>
    initialUrls.map((url) => ({ id: url, src: url, url, status: "done" as const })),
  );
  const [notice, setNotice] = useState<string | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);
  const dragFrom = useRef<number | null>(null);

  const itemsRef = useRef(items);
  useEffect(() => {
    itemsRef.current = items;
  });
  // Release any temporary preview URLs when the form goes away.
  useEffect(() => {
    return () => {
      for (const item of itemsRef.current) {
        if (item.local) URL.revokeObjectURL(item.src);
      }
    };
  }, []);

  const uploading = items.some((i) => i.status === "uploading");
  const failed = items.some((i) => i.status === "error");
  useEffect(() => {
    onBlockedChange?.(uploading || failed);
  }, [uploading, failed, onBlockedChange]);

  function patch(id: string, changes: Partial<PhotoItem>) {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...changes } : item)));
  }

  async function upload(id: string, file: File) {
    try {
      const { blob, ext, type, thumb } = await prepareListingPhoto(file);
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Your session expired. Sign in again.");

      const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage
        .from(LISTING_PHOTO_BUCKET)
        .upload(path, blob, { contentType: type });
      if (error) throw new Error(error.message);

      // The small copy is a nice-to-have: if it fails to upload, cards simply
      // fall back to the full-size photo.
      if (thumb) {
        const thumbPath = thumbnailPath(path);
        if (thumbPath) {
          await supabase.storage
            .from(LISTING_PHOTO_BUCKET)
            .upload(thumbPath, thumb, { contentType: "image/jpeg" });
        }
      }

      const { data } = supabase.storage.from(LISTING_PHOTO_BUCKET).getPublicUrl(path);
      patch(id, { url: data.publicUrl, status: "done", error: undefined });
    } catch (e) {
      patch(id, {
        status: "error",
        error: e instanceof Error ? e.message : "Upload failed",
      });
    }
  }

  function addFiles(list: FileList | File[]) {
    const images = Array.from(list).filter(
      (f) => f.type.startsWith("image/") || /\.(heic|heif)$/i.test(f.name),
    );
    const room = MAX_LISTING_PHOTOS - items.length;
    const accepted = images.slice(0, Math.max(0, room));

    const messages: string[] = [];
    if (images.length < list.length) messages.push("Some files weren't photos, so they were skipped.");
    if (images.length > accepted.length) {
      messages.push(`Only ${MAX_LISTING_PHOTOS} photos fit, so some weren't added.`);
    }
    setNotice(messages.length > 0 ? messages.join(" ") : null);

    const added: PhotoItem[] = accepted.map((file) => ({
      id: crypto.randomUUID(),
      src: URL.createObjectURL(file),
      url: null,
      status: "uploading",
      file,
      local: true,
    }));
    if (added.length === 0) return;

    setItems((prev) => [...prev, ...added]);
    for (const item of added) void upload(item.id, item.file as File);
  }

  function retry(item: PhotoItem) {
    if (!item.file) return;
    patch(item.id, { status: "uploading", error: undefined });
    void upload(item.id, item.file);
  }

  function remove(item: PhotoItem) {
    if (item.local) URL.revokeObjectURL(item.src);
    setItems((prev) => prev.filter((i) => i.id !== item.id));

    // A photo uploaded during this visit and then removed is cleaned out of
    // storage right away. Saved photos are cleaned up when the listing saves.
    if (item.file && item.url) {
      const path = storagePathFromUrl(item.url);
      if (path) {
        void createClient().storage.from(LISTING_PHOTO_BUCKET).remove(pathsWithThumbnails([path]));
      }
    }
  }

  function move(from: number, to: number) {
    if (to < 0 || to >= items.length || from === to) return;
    setItems((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  }

  const full = items.length >= MAX_LISTING_PHOTOS;

  return (
    <div className="flex flex-col gap-3">
      {items
        .filter((i) => i.status === "done" && i.url)
        .map((i) => (
          <input key={i.id} type="hidden" name="photo_urls" value={i.url as string} />
        ))}

      <div className="flex items-baseline justify-between">
        <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Photos <span className="font-normal text-zinc-500 dark:text-zinc-400">(optional)</span>
        </span>
        <span className="text-xs text-zinc-500 dark:text-zinc-400">
          {items.length} of {MAX_LISTING_PHOTOS}
        </span>
      </div>

      <label
        onDragOver={(e) => {
          if (e.dataTransfer.types.includes("Files")) e.preventDefault();
        }}
        onDrop={(e) => {
          if (e.dataTransfer.files.length > 0) {
            e.preventDefault();
            addFiles(e.dataTransfer.files);
          }
        }}
        className={`flex cursor-pointer flex-col items-center gap-1 rounded-xl border-2 border-dashed border-zinc-300 bg-white px-4 py-5 text-center transition-colors focus-within:ring-2 focus-within:ring-accent-600/40 hover:border-zinc-400 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950 dark:hover:bg-zinc-900 ${
          full ? "pointer-events-none opacity-50" : ""
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          className="h-6 w-6 text-zinc-500 dark:text-zinc-400"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <circle cx="9" cy="10.5" r="1.5" />
          <path d="M21 16l-5-5-8 8" />
        </svg>
        <span className="text-sm font-medium text-zinc-800 dark:text-zinc-100">
          {full ? "That's the maximum" : "Add photos"}
        </span>
        <span className="text-xs text-zinc-500 dark:text-zinc-400">
          Drag them here or tap to choose
        </span>
        <input
          type="file"
          accept="image/*"
          multiple
          disabled={full}
          className="sr-only"
          onChange={(e) => {
            if (e.target.files) addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </label>

      {notice && <p className="text-xs text-amber-700 dark:text-amber-400">{notice}</p>}

      {items.length > 0 && (
        <>
          <div className="grid grid-cols-3 gap-2">
            {items.map((item, i) => (
              <div
                key={item.id}
                draggable
                onDragStart={(e) => {
                  dragFrom.current = i;
                  e.dataTransfer.effectAllowed = "move";
                  e.dataTransfer.setData("text/plain", String(i));
                }}
                onDragOver={(e) => {
                  if (dragFrom.current === null) return;
                  e.preventDefault();
                  setOverIndex(i);
                }}
                onDrop={(e) => {
                  if (dragFrom.current === null) return;
                  e.preventDefault();
                  e.stopPropagation();
                  move(dragFrom.current, i);
                  dragFrom.current = null;
                  setOverIndex(null);
                }}
                onDragEnd={() => {
                  dragFrom.current = null;
                  setOverIndex(null);
                }}
                className={`relative aspect-[4/3] overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-800 ${
                  overIndex === i ? "ring-2 ring-accent-600" : ""
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- local preview or Supabase Storage URL */}
                <img
                  src={item.src}
                  alt={`Photo ${i + 1}${i === 0 ? ", the cover photo" : ""}`}
                  draggable={false}
                  className={`h-full w-full object-cover ${item.status === "done" ? "" : "opacity-50"}`}
                />

                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1.5 top-1.5 hidden text-white drop-shadow sm:block"
                >
                  <GripIcon />
                </span>

                <button
                  type="button"
                  aria-label={`Remove photo ${i + 1}`}
                  onClick={() => remove(item)}
                  className={`${tileButton} absolute right-1.5 top-1.5`}
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-3.5 w-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>

                {i === 0 && (
                  <span className="absolute bottom-1.5 left-1.5 rounded-full bg-accent-600 px-2 py-0.5 text-[11px] font-medium text-white">
                    Cover
                  </span>
                )}

                {item.status === "done" && (
                  <div className="absolute bottom-1.5 right-1.5 flex gap-1">
                    {i > 0 && (
                      <button
                        type="button"
                        aria-label={`Move photo ${i + 1} earlier`}
                        onClick={() => move(i, i - 1)}
                        className={`${tileButton} h-6 w-6`}
                      >
                        <Arrow direction="left" />
                      </button>
                    )}
                    {i < items.length - 1 && (
                      <button
                        type="button"
                        aria-label={`Move photo ${i + 1} later`}
                        onClick={() => move(i, i + 1)}
                        className={`${tileButton} h-6 w-6`}
                      >
                        <Arrow direction="right" />
                      </button>
                    )}
                  </div>
                )}

                {item.status === "uploading" && (
                  <div className="absolute inset-x-3 bottom-3 flex flex-col items-center gap-1.5">
                    <span className="text-[11px] font-medium text-zinc-800 dark:text-zinc-100">
                      Uploading
                    </span>
                    <span className="block h-1 w-full overflow-hidden rounded-full bg-zinc-300 dark:bg-zinc-600">
                      <span className="block h-full w-1/2 animate-pulse rounded-full bg-accent-600" />
                    </span>
                  </div>
                )}

                {item.status === "error" && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-white/80 p-2 text-center dark:bg-zinc-900/80">
                    <span className="text-[11px] font-medium text-red-700 dark:text-red-400">
                      {item.error ?? "Upload failed"}
                    </span>
                    {item.file && (
                      <button
                        type="button"
                        onClick={() => retry(item)}
                        className="rounded-full bg-accent-600 px-2.5 py-0.5 text-[11px] font-medium text-white hover:bg-accent-700"
                      >
                        Try again
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Drag to reorder, or use the arrows. The first photo is the cover people see in search.
          </p>
          {failed && (
            <p className="text-xs text-red-700 dark:text-red-400">
              A photo didn&apos;t upload. Try again or remove it before saving.
            </p>
          )}
        </>
      )}
    </div>
  );
}
