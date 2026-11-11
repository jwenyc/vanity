"use client";

import Link from "next/link";
import { useState } from "react";

// How many neighborhood tags show before "Show all".
const INITIAL_COUNT = 8;

// Homepage neighborhood picker: three borough tabs, and under the active tab
// a set of neighborhood tags that each open Browse filtered to that
// neighborhood. Only one borough's list is on screen at a time, so it stays
// compact.
export function NeighborhoodBrowser({
  boroughs,
}: {
  boroughs: Record<string, readonly string[]>;
}) {
  const names = Object.keys(boroughs);
  const [active, setActive] = useState(names[0]);
  const [showAll, setShowAll] = useState(false);

  const neighborhoods = boroughs[active] ?? [];
  const visible = showAll ? neighborhoods : neighborhoods.slice(0, INITIAL_COUNT);
  const hidden = neighborhoods.length - visible.length;

  function choose(name: string) {
    setActive(name);
    setShowAll(false);
  }

  function onKeyDown(e: React.KeyboardEvent, index: number) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (index + (e.key === "ArrowRight" ? 1 : -1) + names.length) % names.length;
    choose(names[next]);
    document.getElementById(`borough-tab-${names[next]}`)?.focus();
  }

  const chip =
    "rounded-full border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-accent-600 hover:text-accent-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-accent-600 dark:hover:text-accent-300";

  return (
    <div>
      <div
        role="tablist"
        aria-label="Borough"
        className="flex gap-1 rounded-xl bg-zinc-100 p-1 dark:bg-zinc-800"
      >
        {names.map((name, i) => {
          const selected = name === active;
          return (
            <button
              key={name}
              id={`borough-tab-${name}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls="borough-panel"
              tabIndex={selected ? 0 : -1}
              onClick={() => choose(name)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={`flex-1 rounded-lg px-3 py-2 text-sm transition-all motion-reduce:transition-none ${
                selected
                  ? "bg-white font-medium text-zinc-900 shadow-sm dark:bg-zinc-700 dark:text-zinc-50"
                  : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
              }`}
            >
              {name}
            </button>
          );
        })}
      </div>

      <div
        id="borough-panel"
        role="tabpanel"
        aria-labelledby={`borough-tab-${active}`}
        key={active}
        className="mt-3 flex animate-[vanity-fade-in_200ms_ease-out] flex-wrap gap-2 motion-reduce:animate-none"
      >
        {visible.map((name) => (
          <Link key={name} href={`/listings?neighborhood=${encodeURIComponent(name)}`} className={chip}>
            {name}
          </Link>
        ))}
        {hidden > 0 && (
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="rounded-full px-3 py-1.5 text-xs font-medium text-zinc-600 underline decoration-zinc-300 underline-offset-2 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:decoration-zinc-600 dark:hover:text-zinc-50"
          >
            Show all {neighborhoods.length}
          </button>
        )}
        {showAll && neighborhoods.length > INITIAL_COUNT && (
          <button
            type="button"
            onClick={() => setShowAll(false)}
            className="rounded-full px-3 py-1.5 text-xs font-medium text-zinc-600 underline decoration-zinc-300 underline-offset-2 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:decoration-zinc-600 dark:hover:text-zinc-50"
          >
            Show fewer
          </button>
        )}
      </div>
    </div>
  );
}
