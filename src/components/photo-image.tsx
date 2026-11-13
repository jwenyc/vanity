"use client";

import { useState, type ImgHTMLAttributes } from "react";
import { thumbnailUrl } from "@/lib/listing-photos";

// A listing photo for cards and the swipe deck. It asks for the small copy
// first and falls back to the original when there is none (photos uploaded
// before small copies existed).
export function PhotoImage({
  src,
  alt,
  ...rest
}: { src: string; alt: string } & Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt">) {
  const thumb = thumbnailUrl(src);
  const [useOriginal, setUseOriginal] = useState(false);

  // A ref callback (not onError alone) because the image can fail before React
  // has attached its handler on a server-rendered page.
  function check(img: HTMLImageElement | null) {
    if (img && img.complete && img.naturalWidth === 0 && img.src.includes("-thumb")) {
      setUseOriginal(true);
    }
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- external Supabase Storage URLs
    <img
      {...rest}
      ref={check}
      src={useOriginal ? src : thumb}
      alt={alt}
      onError={() => {
        if (!useOriginal && thumb !== src) setUseOriginal(true);
      }}
    />
  );
}
