import type { Metadata } from "next";
import Link from "next/link";
import { SkylineArt } from "@/components/skyline-art";

export const metadata: Metadata = {
  title: "Listing unavailable — Vanity",
};

// Shown when a listing link does not resolve for this viewer: it was booked
// or taken down, is still waiting on review, or the link is wrong. (Pending,
// booked and expired listings are intentionally invisible to everyone but
// the host, so they all look like this.)
export default function ListingNotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
      <SkylineArt />

      <h1 className="mt-8 font-serif text-3xl font-medium tracking-tight text-zinc-900 dark:text-zinc-50">
        That listing isn&apos;t available
      </h1>
      <p className="mt-3 max-w-sm text-sm text-zinc-600 dark:text-zinc-400">
        It may have been booked or taken down, or it&apos;s still being reviewed. Plenty of other
        sublets are waiting.
      </p>

      <div className="mt-8 flex w-full max-w-xs flex-col gap-3">
        <Link
          href="/listings"
          className="rounded-xl bg-accent-600 px-4 py-3 text-center text-base font-semibold text-white transition-colors hover:bg-accent-700"
        >
          Browse sublets
        </Link>
        <Link
          href="/"
          className="rounded-xl border border-zinc-300 px-4 py-3 text-center text-base font-semibold text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
        >
          Back to home
        </Link>
      </div>
    </main>
  );
}
