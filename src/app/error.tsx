"use client";

import * as Sentry from "@sentry/nextjs";
import Link from "next/link";
import { useEffect } from "react";
import { SkylineArt } from "@/components/skyline-art";

// Shown when something breaks while a page is loading or running, in place of
// that page, with the header and footer still around it. (global-error.tsx is
// the last resort for failures in the layout itself.)
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // An error caught by this boundary is "handled", so Sentry's automatic
    // listeners never see it; report it here.
    Sentry.captureException(error);
  }, [error]);

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
      <SkylineArt mark="!" />

      <h1 className="mt-8 font-serif text-3xl font-medium tracking-tight text-zinc-900 dark:text-zinc-50">
        Something went wrong
      </h1>
      <p className="mt-3 max-w-sm text-sm text-zinc-600 dark:text-zinc-400">
        That&apos;s on us, not you. Give it another try, and if it keeps happening, let us know.
      </p>

      <div className="mt-8 flex w-full max-w-xs flex-col gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-xl bg-accent-600 px-4 py-3 text-center text-base font-semibold text-white transition-colors hover:bg-accent-700"
        >
          Try again
        </button>
        <Link
          href="/"
          className="rounded-xl border border-zinc-300 px-4 py-3 text-center text-base font-semibold text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
        >
          Back to home
        </Link>
      </div>

      {error.digest && (
        <p className="mt-8 text-xs text-zinc-500 dark:text-zinc-400">
          Reference: <span className="font-mono">{error.digest}</span>
        </p>
      )}
    </main>
  );
}
