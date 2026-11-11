"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Avatar } from "./avatar";
import { Icon } from "./nav-icons";
import { ThemeToggle } from "./theme-toggle";
import { VerifiedBadge } from "./verified-badge";

const EASE = "[transition-timing-function:cubic-bezier(0.22,1,0.36,1)]";

// The profile picture at the far right of the desktop header. Clicking it
// opens a small card with the person's profile link, the verified badge, the
// theme switch, and Sign out, so none of that has to sit in the bar itself.
// (On phones all of this lives in the hamburger sheet instead.)
export function AccountMenu({
  userId,
  avatarUrl,
  displayName,
  emailDomain,
  signOutAction,
}: {
  userId: string;
  avatarUrl: string | null;
  displayName: string | null;
  emailDomain: string | null;
  signOutAction: () => Promise<void>;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close whenever the page changes.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Account menu"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls="account-menu"
        className={`flex rounded-full ring-2 transition-all active:scale-95 motion-reduce:transition-none ${
          open
            ? "ring-zinc-300 dark:ring-zinc-600"
            : "ring-transparent hover:ring-zinc-200 dark:hover:ring-zinc-700"
        }`}
      >
        <Avatar avatarUrl={avatarUrl} fallbackText={displayName || emailDomain || "?"} size="sm" />
      </button>

      {/* Invisible catcher so a click anywhere else closes the card. */}
      <div
        aria-hidden="true"
        onClick={() => setOpen(false)}
        className={`fixed inset-0 z-40 ${open ? "block" : "hidden"}`}
      />

      <div
        id="account-menu"
        inert={!open}
        className={`absolute right-0 top-full z-50 mt-2 w-64 origin-top-right rounded-2xl border border-zinc-200 bg-white p-2 shadow-xl transition-all duration-200 motion-reduce:transition-none dark:border-zinc-800 dark:bg-zinc-900 ${EASE} ${
          open
            ? "translate-y-0 scale-100 opacity-100"
            : "pointer-events-none -translate-y-1 scale-95 opacity-0"
        }`}
      >
        <Link
          href={`/profile/${userId}`}
          onClick={() => setOpen(false)}
          className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800"
        >
          <Avatar avatarUrl={avatarUrl} fallbackText={displayName || emailDomain || "?"} size="sm" />
          <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
            <span className="max-w-full truncate text-sm font-medium text-zinc-900 dark:text-zinc-50">
              {displayName || "Your profile"}
            </span>
            {emailDomain && <VerifiedBadge domain={emailDomain} />}
          </span>
        </Link>

        <div className="my-2 border-t border-zinc-200 dark:border-zinc-800" />

        <div className="flex items-center justify-between px-2 py-1">
          <span className="text-sm text-zinc-500 dark:text-zinc-400">Theme</span>
          <ThemeToggle />
        </div>

        <div className="my-2 border-t border-zinc-200 dark:border-zinc-800" />

        <form action={signOutAction}>
          <button
            type="submit"
            className="flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
          >
            <Icon name="signout" className="h-4 w-4" />
            Sign out
          </button>
        </form>
      </div>
    </div>
  );
}
