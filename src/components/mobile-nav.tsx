"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ThemeToggle } from "./theme-toggle";
import { Icon, type NavIcon } from "./nav-icons";

export interface NavLink {
  href: string;
  label: string;
  icon: NavIcon;
  /** Shows a small pulsing dot, e.g. unread messages. */
  badge?: boolean;
}

// An unread marker with a soft ping. The ring is skipped for people who have
// reduced motion turned on.
function Dot() {
  return (
    <span className="relative flex h-2 w-2" role="img" aria-label="Unread">
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-60 motion-reduce:animate-none" />
      <span className="relative inline-flex h-2 w-2 rounded-full bg-blue-500" />
    </span>
  );
}

// Of all the links whose address matches the current page, the longest wins,
// so /listings/mine highlights "My listings" and not "Browse".
function activeHref(pathname: string, links: NavLink[]): string | null {
  let best: string | null = null;
  for (const link of links) {
    if (pathname === link.href || pathname.startsWith(`${link.href}/`)) {
      if (!best || link.href.length > best.length) best = link.href;
    }
  }
  return best;
}

const EASE = "[transition-timing-function:cubic-bezier(0.22,1,0.36,1)]";

// Inline links on wider screens; on phones, an animated hamburger that opens a
// sheet below the header. Everything animates with plain CSS transitions and
// switches them off for people who prefer reduced motion.
export function MobileNav({
  links,
  hasIndicator,
  signOutAction,
}: {
  links: NavLink[];
  hasIndicator?: boolean;
  signOutAction: () => Promise<void>;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close whenever the page changes (a link tap, the back button, ...). Adjusting
  // state during render is the React-recommended way to reset on a changed value.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  const active = activeHref(pathname, links);

  // While the menu is open: Escape closes it, and the page behind it stays put.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  const stagger = (index: number) => ({ transitionDelay: open ? `${90 + index * 45}ms` : "0ms" });
  const reveal = open ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0";

  return (
    <>
      {/* Wider screens: icon + label links with a sliding underline. Sign out
          lives in the profile-picture menu (account-menu.tsx) on these. */}
      <nav aria-label="Main" className="hidden items-center gap-6 sm:flex">
        {links.map((link) => {
          const isActive = link.href === active;
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive ? "page" : undefined}
              className={`group relative flex items-center gap-1.5 py-1 text-sm font-medium transition-colors motion-reduce:transition-none ${
                isActive
                  ? "text-zinc-900 dark:text-zinc-50"
                  : "text-zinc-700 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-50"
              }`}
            >
              <Icon
                name={link.icon}
                className={`h-[15px] w-[15px] flex-none transition-colors motion-reduce:transition-none ${
                  isActive
                    ? "text-accent-600"
                    : "text-zinc-400 group-hover:text-zinc-600 dark:text-zinc-500 dark:group-hover:text-zinc-300"
                }`}
              />
              {link.label}
              {link.badge && <Dot />}
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 -bottom-0.5 h-0.5 origin-left rounded-full bg-accent-600 transition-transform duration-300 motion-reduce:transition-none ${EASE} ${
                  isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                }`}
              />
            </Link>
          );
        })}
      </nav>

      {/* Phones: animated hamburger + sheet. */}
      <div className="sm:hidden">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          className="relative z-50 flex h-10 w-10 items-center justify-center rounded-xl text-zinc-700 transition-all hover:bg-zinc-100 active:scale-90 motion-reduce:transition-none dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          <span className="relative block h-3.5 w-5" aria-hidden="true">
            <span
              className={`absolute left-0 h-0.5 w-5 rounded-full bg-current transition-all duration-300 motion-reduce:transition-none ${EASE} ${
                open ? "top-1.5 rotate-45" : "top-0"
              }`}
            />
            <span
              className={`absolute left-0 top-1.5 h-0.5 w-5 rounded-full bg-current transition-all duration-200 motion-reduce:transition-none ${
                open ? "scale-x-0 opacity-0" : "scale-x-100 opacity-100"
              }`}
            />
            <span
              className={`absolute left-0 h-0.5 w-5 rounded-full bg-current transition-all duration-300 motion-reduce:transition-none ${EASE} ${
                open ? "top-1.5 -rotate-45" : "top-3"
              }`}
            />
          </span>
          {hasIndicator && !open && (
            <span className="absolute right-1.5 top-1.5">
              <Dot />
            </span>
          )}
        </button>

        <div
          aria-hidden="true"
          onClick={() => setOpen(false)}
          className={`fixed inset-0 z-40 bg-zinc-900/35 backdrop-blur-sm transition-opacity duration-300 motion-reduce:transition-none ${
            open ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        />

        <div
          id="mobile-menu"
          inert={!open}
          className={`fixed inset-x-3 top-16 z-50 origin-top-right rounded-3xl border border-zinc-200 bg-white p-3 shadow-2xl transition-all duration-300 motion-reduce:transition-none dark:border-zinc-800 dark:bg-zinc-900 ${EASE} ${
            open
              ? "translate-y-0 scale-100 opacity-100"
              : "pointer-events-none -translate-y-3 scale-95 opacity-0"
          }`}
        >
          <nav aria-label="Main">
            <ul className="flex flex-col gap-1">
              {links.map((link, i) => {
                const isActive = link.href === active;
                return (
                  <li
                    key={link.href}
                    style={stagger(i)}
                    className={`transition-all duration-300 motion-reduce:transition-none ${EASE} ${reveal}`}
                  >
                    <Link
                      href={link.href}
                      onClick={() => setOpen(false)}
                      aria-current={isActive ? "page" : undefined}
                      className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 text-base font-medium transition-colors ${
                        isActive
                          ? "bg-accent-600 text-white"
                          : "text-zinc-800 hover:bg-zinc-100 active:bg-zinc-200 dark:text-zinc-100 dark:hover:bg-zinc-800 dark:active:bg-zinc-700"
                      }`}
                    >
                      <span
                        className={`flex h-9 w-9 flex-none items-center justify-center rounded-xl transition-colors ${
                          isActive
                            ? "bg-white/15"
                            : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                        }`}
                      >
                        <Icon name={link.icon} className="h-[18px] w-[18px]" />
                      </span>
                      <span className="flex-1">{link.label}</span>
                      {link.badge && <Dot />}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div
            style={stagger(links.length)}
            className={`mt-2 border-t border-zinc-200 pt-3 transition-all duration-300 motion-reduce:transition-none dark:border-zinc-800 ${EASE} ${reveal}`}
          >
            <div className="flex items-center justify-between px-3 pb-2">
              <span className="text-sm text-zinc-500 dark:text-zinc-400">Theme</span>
              <ThemeToggle />
            </div>
            <form action={signOutAction}>
              <button
                type="submit"
                className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-base font-medium text-zinc-600 transition-colors hover:bg-zinc-100 active:bg-zinc-200 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:active:bg-zinc-700"
              >
                <span className="flex h-9 w-9 flex-none items-center justify-center rounded-xl bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                  <Icon name="signout" className="h-[18px] w-[18px]" />
                </span>
                Sign out
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
