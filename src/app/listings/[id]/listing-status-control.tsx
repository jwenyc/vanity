"use client";

import type { Listing } from "@/lib/supabase/types";
import { setListingStatus } from "./actions";

const OPTIONS: { value: Listing["status"]; label: string }[] = [
  { value: "active", label: "Active" },
  { value: "booked", label: "Booked" },
  { value: "expired", label: "Expired" },
];

export function ListingStatusControl({
  listingId,
  status,
}: {
  listingId: string;
  status: Listing["status"];
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Status</span>
      <div className="inline-flex overflow-hidden rounded-lg border border-zinc-300 dark:border-zinc-700">
        {OPTIONS.map((option, i) => (
          <form key={option.value} action={setListingStatus.bind(null, listingId, option.value)}>
            <button
              type="submit"
              disabled={option.value === status}
              className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                i > 0 ? "border-l border-zinc-300 dark:border-zinc-700" : ""
              } ${
                option.value === status
                  ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
                  : "bg-white text-zinc-500 hover:bg-zinc-50 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-900"
              }`}
            >
              {option.label}
            </button>
          </form>
        ))}
      </div>
    </div>
  );
}
