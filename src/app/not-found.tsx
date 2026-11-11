import type { Metadata } from "next";
import Link from "next/link";
import { SkylineArt } from "@/components/skyline-art";

export const metadata: Metadata = {
  title: "Page not found — Vanity",
};

const primaryButton =
  "rounded-xl bg-accent-600 px-4 py-3 text-center text-base font-semibold text-white transition-colors hover:bg-accent-700";
const chip =
  "rounded-full border border-zinc-300 px-3.5 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
      <SkylineArt />

      <p className="mt-8 text-sm font-medium text-zinc-500 dark:text-zinc-400">Error 404</p>
      <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight text-zinc-900 dark:text-zinc-50">
        We couldn&apos;t find that page
      </h1>
      <p className="mt-3 max-w-sm text-sm text-zinc-600 dark:text-zinc-400">
        The link may be old or mistyped, or the listing may have been booked or taken down.
      </p>

      <div className="mt-8 flex w-full max-w-xs flex-col gap-3">
        <Link href="/" className={primaryButton}>
          Back to home
        </Link>
      </div>

      <div className="mt-8 flex flex-col items-center gap-3">
        <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Or try one of these</span>
        <div className="flex flex-wrap justify-center gap-2">
          <Link href="/discover" className={chip}>
            Discover sublets
          </Link>
          <Link href="/listings" className={chip}>
            Browse
          </Link>
          <Link href="/listings/new" className={chip}>
            Post a sublet
          </Link>
        </div>
      </div>
    </main>
  );
}
