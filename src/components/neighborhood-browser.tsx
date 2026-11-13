"use client";

import Link from "next/link";
import { useState } from "react";
import { SubwayBullet } from "@/components/subway-bullet";
import { getGuideByName, guidePath } from "@/lib/neighborhood-guides";

// How many neighborhood tags show before "Show all".
const INITIAL_COUNT = 8;

// Homepage neighborhood picker and guide: three borough tabs, and under the
// active tab a set of neighborhood tags. Picking a tag opens a short guide for
// it right below (the vibe, the trains, the commute, honest trade-offs) with a
// button into Browse. Only one borough's list and one guide are on screen at a
// time, so it stays compact.
export function NeighborhoodBrowser({
  boroughs,
}: {
  boroughs: Record<string, readonly string[]>;
}) {
  const names = Object.keys(boroughs);
  const [active, setActive] = useState(names[0]);
  const [showAll, setShowAll] = useState(false);
  // Start with the borough's first neighborhood open so the guide is visible
  // straight away instead of the section looking like a plain list of tags.
  const [selected, setSelected] = useState<string>(boroughs[names[0]]?.[0] ?? "");

  const neighborhoods = boroughs[active] ?? [];
  const visible = showAll ? neighborhoods : neighborhoods.slice(0, INITIAL_COUNT);
  const hidden = neighborhoods.length - visible.length;

  function choose(name: string) {
    setActive(name);
    setShowAll(false);
    setSelected(boroughs[name]?.[0] ?? "");
  }

  const guide = getGuideByName(selected);

  function onKeyDown(e: React.KeyboardEvent, index: number) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (index + (e.key === "ArrowRight" ? 1 : -1) + names.length) % names.length;
    choose(names[next]);
    document.getElementById(`borough-tab-${names[next]}`)?.focus();
  }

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
        {visible.map((name) => {
          const isSelected = name === selected;
          return (
            <button
              key={name}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setSelected(name)}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                isSelected
                  ? "border-accent-600 bg-accent-600 text-white"
                  : "border-zinc-300 bg-white text-zinc-700 hover:border-accent-600 hover:text-accent-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-accent-600 dark:hover:text-accent-300"
              }`}
            >
              {name}
            </button>
          );
        })}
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

      {guide && (
        <div
          key={guide.name}
          aria-live="polite"
          className="mt-4 animate-[vanity-fade-in_200ms_ease-out] rounded-2xl bg-white p-4 shadow-card motion-reduce:animate-none dark:bg-zinc-900"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-serif text-xl font-medium text-zinc-900 dark:text-zinc-50">
                {guide.name}
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {guide.feel} &middot; {guide.toMidtown} to Midtown
              </p>
            </div>
            <Link
              href={guidePath(guide.name)}
              className="flex-none text-xs font-medium text-accent-600 underline-offset-2 hover:underline dark:text-accent-700"
            >
              Full guide &rsaquo;
            </Link>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {guide.lines.map((line) => (
              <SubwayBullet key={line} line={line} />
            ))}
          </div>

          <p className="mt-3 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
            {guide.about}
          </p>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {guide.tags.map((tag) => (
              <span
                key={tag.label}
                className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                  tag.tone === "good"
                    ? "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300"
                    : "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300"
                }`}
              >
                {tag.label}
              </span>
            ))}
          </div>

          <Link
            href={`/listings?neighborhood=${encodeURIComponent(guide.name)}`}
            className="mt-4 block rounded-xl bg-accent-600 px-4 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-accent-700"
          >
            See sublets in {guide.name}
          </Link>
        </div>
      )}

      <Link
        href="/neighborhoods"
        className="mt-3 block text-center text-xs font-medium text-zinc-600 underline decoration-zinc-300 underline-offset-2 hover:text-zinc-900 dark:text-zinc-400 dark:decoration-zinc-600 dark:hover:text-zinc-50"
      >
        Compare all neighborhoods
      </Link>
    </div>
  );
}
