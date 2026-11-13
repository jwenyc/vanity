import type { Metadata } from "next";
import Link from "next/link";
import { BOROUGHS, NEIGHBORHOOD_GUIDES, guidePath } from "@/lib/neighborhood-guides";

export const metadata: Metadata = {
  title: "NYC neighborhood guides — Vanity",
  description:
    "Quick guides to the neighborhoods interns and new grads sublet in: subway lines, commute to Midtown, and what each area is like.",
};

export default function NeighborhoodsPage() {
  return (
    <main className="flex flex-1 flex-col px-6 py-8">
      <div className="mx-auto w-full max-w-md">
        <h1 className="font-serif text-3xl font-medium tracking-tight text-zinc-900 dark:text-zinc-50">
          Neighborhood guides
        </h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          A quick read on where to live this summer: how the area feels, which trains run there, and
          how long it takes to get to Midtown.
        </p>

        {BOROUGHS.map((borough) => (
          <section key={borough} className="mt-8">
            <h2 className="mb-3 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
              {borough}
            </h2>
            <div className="flex flex-col gap-2">
              {NEIGHBORHOOD_GUIDES.filter((g) => g.borough === borough).map((g) => (
                <Link
                  key={g.name}
                  href={guidePath(g.name)}
                  className="flex items-center justify-between rounded-2xl bg-white px-4 py-3 shadow-card transition-colors hover:bg-zinc-50 dark:bg-zinc-900 dark:hover:bg-zinc-800"
                >
                  <span>
                    <span className="block text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                      {g.name}
                    </span>
                    <span className="block text-xs text-zinc-500 dark:text-zinc-400">
                      {g.feel} &middot; {g.toMidtown} to Midtown
                    </span>
                  </span>
                  <span aria-hidden="true" className="text-zinc-400">
                    &rsaquo;
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
