"use client";

import Link from "next/link";
import { useRef, useState } from "react";

// More dots than this stops reading as dots, so a counter ("3/9") is shown.
const MAX_DOTS = 6;

// The photo area of a listing card. Photos sit side by side and snap into
// place, so on a phone you just swipe (it is plain native scrolling, so it
// feels like the rest of the phone); on a computer, arrows appear on hover and
// trackpad swipes work. Tapping or clicking a photo still opens the listing.
// `children` is for badges that sit on top of the photo (they should not
// intercept taps).
export function PhotoCarousel({
  photos,
  href,
  alt,
  children,
}: {
  photos: string[];
  href: string;
  alt: string;
  children?: React.ReactNode;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const count = photos.length;

  function onScroll() {
    const el = scroller.current;
    if (!el || el.clientWidth === 0) return;
    const next = Math.round(el.scrollLeft / el.clientWidth);
    setIndex((prev) => (prev === next ? prev : next));
  }

  function go(delta: number) {
    const el = scroller.current;
    if (!el) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({
      left: (index + delta) * el.clientWidth,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }

  const arrowClass =
    "pointer-events-none absolute top-1/2 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-zinc-900 opacity-0 shadow-sm transition-opacity hover:bg-white focus-visible:pointer-events-auto focus-visible:opacity-100 group-hover:pointer-events-auto group-hover:opacity-100 sm:flex";

  return (
    <div className="relative h-40 w-full overflow-hidden">
      {count === 0 ? (
        <Link href={href} className="block h-full w-full" aria-label={alt}>
          <div className="relative h-full w-full overflow-hidden bg-gradient-to-br from-accent-600 via-accent-500 to-accent-300">
            <svg
              viewBox="0 0 400 160"
              className="absolute inset-0 h-full w-full opacity-30"
              aria-hidden="true"
            >
              <rect x="40" y="30" width="70" height="130" fill="#fff8f3" />
              <rect x="130" y="58" width="55" height="102" fill="#fff8f3" />
              <rect x="205" y="12" width="80" height="148" fill="#fff8f3" />
              <rect x="305" y="70" width="60" height="90" fill="#fff8f3" />
            </svg>
          </div>
        </Link>
      ) : (
        <div
          ref={scroller}
          onScroll={onScroll}
          role={count > 1 ? "group" : undefined}
          aria-roledescription={count > 1 ? "carousel" : undefined}
          aria-label={count > 1 ? `${alt}, ${count} photos` : undefined}
          className="flex h-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {photos.map((src, i) => (
            <Link
              key={src}
              href={href}
              tabIndex={i === 0 ? 0 : -1}
              className="block h-full w-full flex-none snap-center"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- external Supabase Storage URLs */}
              <img
                src={src}
                alt={i === 0 ? alt : `${alt}, photo ${i + 1}`}
                draggable={false}
                loading={i === 0 ? undefined : "lazy"}
                decoding="async"
                className="h-full w-full object-cover"
              />
            </Link>
          ))}
        </div>
      )}

      {children}

      {count > 1 && (
        <>
          {index > 0 && (
            <button
              type="button"
              aria-label="Previous photo"
              onClick={() => go(-1)}
              className={`${arrowClass} left-2`}
            >
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M15 5l-7 7 7 7" />
              </svg>
            </button>
          )}
          {index < count - 1 && (
            <button
              type="button"
              aria-label="Next photo"
              onClick={() => go(1)}
              className={`${arrowClass} right-2`}
            >
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M9 5l7 7-7 7" />
              </svg>
            </button>
          )}

          {count <= MAX_DOTS ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5"
            >
              {photos.map((src, i) => (
                <span
                  key={src}
                  className={`h-1.5 rounded-full shadow-[0_0_3px_rgba(0,0,0,0.45)] transition-all ${
                    i === index ? "w-4 bg-white" : "w-1.5 bg-white/60"
                  }`}
                />
              ))}
            </div>
          ) : (
            <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-zinc-900/70 px-2 py-0.5 text-[11px] font-medium text-white">
              {index + 1}/{count}
            </span>
          )}
        </>
      )}
    </div>
  );
}
