"use client";

import { useRouter } from "next/navigation";

// A per-borough jump menu — picking a neighborhood navigates straight to
// Browse filtered on it. Needs to be a client component since native
// <select onChange> navigation isn't expressible as a plain GET form (that
// would need a visible submit button per borough instead).
export function NeighborhoodSelect({
  borough,
  neighborhoods,
}: {
  borough: string;
  neighborhoods: readonly string[];
}) {
  const router = useRouter();

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{borough}</span>
      <select
        defaultValue=""
        onChange={(e) => {
          if (e.target.value) {
            router.push(`/listings?neighborhood=${encodeURIComponent(e.target.value)}`);
          }
        }}
        className="rounded-xl border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-100"
      >
        <option value="" disabled>
          Choose a neighborhood
        </option>
        {neighborhoods.map((n) => (
          <option key={n} value={n}>
            {n}
          </option>
        ))}
      </select>
    </div>
  );
}
