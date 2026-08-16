"use client";

import { useState } from "react";

// Renders `children` (a set of nav links/buttons) inline on wider screens,
// and behind a hamburger dropdown on narrow ones. Children are plain
// Server Component elements (Links, a sign-out form) passed straight
// through — this component only handles the responsive show/hide chrome.
export function MobileNav({
  children,
  hasIndicator,
}: {
  children: React.ReactNode;
  hasIndicator?: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="hidden items-center gap-4 sm:flex">{children}</div>

      <div className="relative sm:hidden">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          className="relative flex h-9 w-9 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900"
        >
          {hasIndicator && !open && (
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-blue-500" />
          )}
          {open ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-5 w-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6L6 18" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-5 w-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          )}
        </button>

        {open && (
          <>
            {/* Click-outside catcher */}
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <div
              onClick={() => setOpen(false)}
              className="absolute right-0 top-full z-20 mt-2 flex w-48 flex-col gap-1 rounded-2xl border border-zinc-200 bg-white p-2 shadow-lg dark:border-zinc-800 dark:bg-zinc-950 [&_a]:rounded-lg [&_a]:px-3 [&_a]:py-2 [&_a]:hover:bg-zinc-50 dark:[&_a]:hover:bg-zinc-900 [&_button]:w-full [&_button]:rounded-lg [&_button]:px-3 [&_button]:py-2 [&_button]:text-left [&_button]:hover:bg-zinc-50 dark:[&_button]:hover:bg-zinc-900"
            >
              {children}
            </div>
          </>
        )}
      </div>
    </>
  );
}
