"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { VerifiedBadge } from "@/components/verified-badge";
import { AmenityTags } from "@/components/amenity-display";
import { decideListing, resetPasses, undoDecision, type DiscoverDecision } from "@/lib/discover-actions";
import { formatBedBath, formatDateRange, formatPrice } from "@/lib/format";

export interface DiscoverListing {
  id: string;
  neighborhood: string;
  price_monthly: number;
  bedrooms: number;
  bathrooms: number;
  start_date: string;
  end_date: string;
  description: string;
  photos: string[];
  amenities: string[];
  hostDomain: string | null;
}

// How far (px) a card has to be dragged sideways before letting go counts
// as a decision rather than a half-hearted nudge.
const SWIPE_THRESHOLD = 90;
const EXIT_MS = 220;

export function DiscoverDeck({ listings }: { listings: DiscoverListing[] }) {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [last, setLast] = useState<{ listing: DiscoverListing; decision: DiscoverDecision } | null>(
    null,
  );
  const [exit, setExit] = useState<DiscoverDecision | null>(null);
  const [dx, setDx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, startRefresh] = useTransition();
  const start = useRef<{ x: number; y: number } | null>(null);

  // When the server sends a fresh batch (after "Check for more" or "Start
  // over"), begin again from its first card. Adjusting state during render
  // is the React-recommended way to reset state when a prop changes.
  const [prevListings, setPrevListings] = useState(listings);
  if (listings !== prevListings) {
    setPrevListings(listings);
    setIndex(0);
    setLast(null);
    setExit(null);
    setDx(0);
  }

  const current = listings[index];

  function decide(decision: DiscoverDecision) {
    if (!current || exit) return;
    const decided = current;
    setError(null);
    setExit(decision);
    setDx(0);

    // Optimistic: the card is already on its way out. If the server call
    // fails we say so, but we don't drag the person back to a card they've
    // moved on from.
    void decideListing(decided.id, decision).then((result) => {
      if (!result.ok) setError("Couldn't record that one. Check your connection.");
    });

    window.setTimeout(() => {
      setIndex((i) => i + 1);
      setLast({ listing: decided, decision });
      setExit(null);
    }, EXIT_MS);
  }

  function undo() {
    if (!last || exit) return;
    const undone = last;
    setError(null);
    setLast(null);
    setIndex((i) => Math.max(0, i - 1));
    void undoDecision(undone.listing.id, undone.decision);
  }

  // Keyboard shortcuts for laptops: left arrow passes, right arrow saves.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") decide("pass");
      if (e.key === "ArrowRight") decide("save");
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function onPointerDown(e: React.PointerEvent) {
    if (exit || (e.pointerType === "mouse" && e.button !== 0)) return;
    start.current = { x: e.clientX, y: e.clientY };
  }

  function onPointerMove(e: React.PointerEvent) {
    if (!start.current) return;
    const moveX = e.clientX - start.current.x;
    const moveY = e.clientY - start.current.y;
    if (!dragging) {
      // Only treat it as a swipe once it's clearly sideways, so scrolling
      // down through the photos never accidentally moves the card.
      if (Math.abs(moveX) > 12 && Math.abs(moveX) > Math.abs(moveY) * 1.5) {
        setDragging(true);
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      } else {
        return;
      }
    }
    setDx(moveX);
  }

  function onPointerEnd() {
    if (dragging) {
      if (dx > SWIPE_THRESHOLD) decide("save");
      else if (dx < -SWIPE_THRESHOLD) decide("pass");
      else setDx(0);
    }
    start.current = null;
    setDragging(false);
  }

  if (!current) {
    return (
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-5 px-6 py-16 text-center">
        <h1 className="font-serif text-2xl font-medium tracking-tight text-zinc-900 dark:text-zinc-50">
          You&apos;re all caught up
        </h1>
        <p className="max-w-xs text-sm text-zinc-500 dark:text-zinc-400">
          That&apos;s every available sublet for now. New ones show up as people post them.
        </p>
        <div className="flex w-full max-w-xs flex-col gap-2.5">
          <Link
            href="/saved"
            className="rounded-xl bg-accent-600 px-4 py-3 text-center text-base font-semibold text-white transition-colors hover:bg-accent-700"
          >
            See your saved sublets
          </Link>
          <button
            type="button"
            disabled={refreshing}
            onClick={() => startRefresh(() => router.refresh())}
            className="rounded-xl border border-zinc-300 px-4 py-3 text-base font-semibold text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-60 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
          >
            {refreshing ? "Checking…" : "Check for new listings"}
          </button>
          <button
            type="button"
            disabled={refreshing}
            onClick={() =>
              startRefresh(async () => {
                await resetPasses();
                router.refresh();
              })
            }
            className="px-4 py-2 text-sm font-medium text-zinc-500 hover:text-zinc-900 disabled:opacity-60 dark:text-zinc-400 dark:hover:text-zinc-50"
          >
            Start over and see the ones I passed on
          </button>
        </div>
        {last && (
          <button
            type="button"
            onClick={undo}
            className="text-sm font-medium text-zinc-500 underline hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
          >
            Undo last {last.decision === "save" ? "save" : "pass"}
          </button>
        )}
      </div>
    );
  }

  const progress = Math.min(Math.abs(dx) / SWIPE_THRESHOLD, 1);
  const x = exit === "save" ? 520 : exit === "pass" ? -520 : dx;
  const showSave = exit === "save" || dx > 0;
  const showPass = exit === "pass" || dx < 0;

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 pb-4 pt-3">
      <div className="relative h-[68dvh] min-h-[420px] max-h-[720px]">
        <article
          key={current.id}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          style={{
            transform: `translateX(${x}px) rotate(${x / 28}deg)`,
            opacity: exit ? 0 : 1,
            transition: dragging ? "none" : `transform ${EXIT_MS}ms ease-out, opacity ${EXIT_MS}ms ease-out`,
            touchAction: "pan-y",
          }}
          className="absolute inset-0 select-none overflow-y-auto overscroll-contain rounded-3xl bg-white shadow-card dark:bg-zinc-900"
        >
          <div className="flex flex-col">
            {current.photos.length > 0 ? (
              current.photos.map((src, i) => (
                // eslint-disable-next-line @next/next/no-img-element -- external Supabase Storage URLs
                <img
                  key={src}
                  src={src}
                  alt=""
                  draggable={false}
                  loading={i === 0 ? "eager" : "lazy"}
                  className="aspect-[4/5] w-full object-cover"
                />
              ))
            ) : (
              <div className="relative flex aspect-[4/5] w-full items-center justify-center overflow-hidden bg-gradient-to-br from-accent-600 via-accent-500 to-accent-300">
                <svg
                  viewBox="0 0 400 160"
                  className="absolute inset-x-0 bottom-0 h-1/2 w-full opacity-30"
                  aria-hidden="true"
                >
                  <rect x="40" y="30" width="70" height="130" fill="#fff8f3" />
                  <rect x="130" y="58" width="55" height="102" fill="#fff8f3" />
                  <rect x="205" y="12" width="80" height="148" fill="#fff8f3" />
                  <rect x="305" y="70" width="60" height="90" fill="#fff8f3" />
                </svg>
                <span className="relative text-sm font-medium text-white/90">No photos yet</span>
              </div>
            )}

            <div className="flex flex-col gap-3 p-5">
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-serif text-2xl font-medium tracking-tight text-zinc-900 dark:text-zinc-50">
                  {current.neighborhood}
                </h2>
                <span className="flex-none rounded-full bg-zinc-100 px-3 py-1.5 text-sm font-bold text-zinc-900 dark:bg-zinc-800 dark:text-zinc-50">
                  {formatPrice(current.price_monthly)}
                </span>
              </div>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                {formatBedBath(current.bedrooms, current.bathrooms)} ·{" "}
                {formatDateRange(current.start_date, current.end_date)}
              </p>
              {current.hostDomain && (
                <div>
                  <VerifiedBadge domain={current.hostDomain} />
                </div>
              )}
              <AmenityTags amenities={current.amenities} max={4} />
              {current.description && (
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                  {current.description}
                </p>
              )}
              <Link
                href={`/listings/${current.id}`}
                className="mt-1 text-sm font-semibold text-zinc-900 underline dark:text-zinc-50"
              >
                See full details
              </Link>
            </div>
          </div>
        </article>

        <span
          aria-hidden="true"
          style={{ opacity: showSave ? Math.max(progress, exit === "save" ? 1 : 0) : 0 }}
          className="pointer-events-none absolute left-5 top-5 -rotate-12 rounded-lg border-2 border-emerald-500 bg-white/90 px-3 py-1 text-lg font-bold tracking-wide text-emerald-600"
        >
          SAVE
        </span>
        <span
          aria-hidden="true"
          style={{ opacity: showPass ? Math.max(progress, exit === "pass" ? 1 : 0) : 0 }}
          className="pointer-events-none absolute right-5 top-5 rotate-12 rounded-lg border-2 border-red-500 bg-white/90 px-3 py-1 text-lg font-bold tracking-wide text-red-600"
        >
          PASS
        </span>
      </div>

      {error && <p className="mt-3 text-center text-xs text-red-600 dark:text-red-400">{error}</p>}

      <div className="mt-4 flex items-center justify-center gap-6">
        <button
          type="button"
          aria-label="Pass on this listing"
          onClick={() => decide("pass")}
          className="flex h-16 w-16 items-center justify-center rounded-full border border-zinc-300 bg-white shadow-card transition-transform active:scale-95 dark:border-zinc-700 dark:bg-zinc-900"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-7 w-7 stroke-zinc-700 dark:stroke-zinc-200"
            fill="none"
            strokeWidth="2.5"
            strokeLinecap="round"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        <button
          type="button"
          onClick={undo}
          disabled={!last}
          className="min-w-12 text-xs font-medium text-zinc-500 underline hover:text-zinc-900 disabled:invisible dark:text-zinc-400 dark:hover:text-zinc-50"
        >
          Undo
        </button>

        <button
          type="button"
          aria-label="Save this listing"
          onClick={() => decide("save")}
          className="flex h-16 w-16 items-center justify-center rounded-full bg-red-500 shadow-card transition-transform active:scale-95"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-7 w-7 fill-white stroke-white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4.318 6.318a4.5 4.5 0 0 0 0 6.364L12 20.364l7.682-7.682a4.5 4.5 0 0 0-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 0 0-6.364 0Z" />
          </svg>
        </button>
      </div>

      <p className="mt-3 text-center text-xs text-zinc-500 dark:text-zinc-400">
        {index + 1} of {listings.length} · swipe or use the buttons
      </p>
    </div>
  );
}
