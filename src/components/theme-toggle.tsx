"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  THEME_EVENT,
  THEME_STORAGE_KEY,
  applyTheme,
  readThemePreference,
  type ThemePreference,
} from "@/lib/theme";

const OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "auto", label: "Auto" },
];

function subscribe(onChange: () => void) {
  window.addEventListener(THEME_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(THEME_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

// A small Light / Dark / Auto switch. The choice is remembered in this
// browser only (not on the account). "Auto" follows the device setting, and
// keeps following it if the device switches (for example at sunset).
export function ThemeToggle() {
  const preference = useSyncExternalStore(subscribe, readThemePreference, () => "auto" as const);

  useEffect(() => {
    if (preference !== "auto") return;
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyTheme("auto");
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, [preference]);

  function choose(next: ThemePreference) {
    try {
      if (next === "auto") localStorage.removeItem(THEME_STORAGE_KEY);
      else localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Storage blocked: the theme still changes for this visit, it just
      // will not be remembered.
    }
    applyTheme(next);
    window.dispatchEvent(new Event(THEME_EVENT));
  }

  return (
    <div
      role="group"
      aria-label="Color theme"
      className="inline-flex overflow-hidden rounded-full border border-zinc-300 text-xs dark:border-zinc-700"
    >
      {OPTIONS.map((option, i) => {
        const active = option.value === preference;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => choose(option.value)}
            className={`px-3 py-1 font-medium transition-colors ${
              i > 0 ? "border-l border-zinc-300 dark:border-zinc-700" : ""
            } ${
              active
                ? "bg-accent-600 text-white"
                : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
