"use client";

import { useState, useTransition } from "react";
import { toggleFavorite } from "@/lib/favorite-actions";

// A sibling of the listing card's <Link> (not nested inside it) so the
// click never triggers navigation — see listing-card.tsx.
export function FavoriteButton({
  listingId,
  initialFavorited,
}: {
  listingId: string;
  initialFavorited: boolean;
}) {
  const [favorited, setFavorited] = useState(initialFavorited);
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      aria-label={favorited ? "Remove from saved" : "Save this listing"}
      aria-pressed={favorited}
      disabled={pending}
      onClick={() => {
        setFavorited((f) => !f);
        startTransition(async () => {
          const result = await toggleFavorite(listingId);
          setFavorited(result.favorited);
        });
      }}
      className="flex h-8 w-8 items-center justify-center rounded-full bg-white/95 shadow-sm transition-transform hover:scale-105 disabled:opacity-70 dark:bg-zinc-950/90"
    >
      <svg
        viewBox="0 0 24 24"
        className={`h-4 w-4 ${favorited ? "fill-accent-600 stroke-accent-600" : "fill-none stroke-zinc-600 dark:stroke-zinc-300"}`}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4.318 6.318a4.5 4.5 0 0 0 0 6.364L12 20.364l7.682-7.682a4.5 4.5 0 0 0-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 0 0-6.364 0Z" />
      </svg>
    </button>
  );
}
