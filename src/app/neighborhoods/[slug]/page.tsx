import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SubwayBullet } from "@/components/subway-bullet";
import {
  NEIGHBORHOOD_GUIDES,
  getGuideBySlug,
  guidePath,
  slugify,
} from "@/lib/neighborhood-guides";

// Typical rent is only shown when at least this many live listings back it up;
// one or two listings would be a misleading "typical".
const MIN_LISTINGS_FOR_RENT = 3;

export function generateStaticParams() {
  return NEIGHBORHOOD_GUIDES.map((g) => ({ slug: slugify(g.name) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) return { title: "Neighborhood — Vanity" };
  return {
    title: `${guide.name} — NYC neighborhood guide | Vanity`,
    description: `What ${guide.name}, ${guide.borough} is like for a summer sublet: subway lines, commute to Midtown, and what to expect.`,
  };
}

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

const dollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export default async function NeighborhoodGuidePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) notFound();

  // Public page: RLS only lets signed-out visitors see approved, active
  // listings, which is exactly the set we want to count.
  const supabase = await createClient();
  const { data: rows } = await supabase
    .from("listings")
    .select("price_monthly")
    .eq("neighborhood", guide.name)
    .eq("approved", true)
    .eq("status", "active");

  const prices = (rows ?? []).map((r) => r.price_monthly);
  const count = prices.length;
  const showRent = count >= MIN_LISTINGS_FOR_RENT;

  const sameBorough = NEIGHBORHOOD_GUIDES.filter(
    (g) => g.borough === guide.borough && g.name !== guide.name,
  );

  const tile =
    "rounded-2xl bg-white p-4 shadow-card dark:bg-zinc-900";
  const tileLabel = "text-xs font-medium text-zinc-500 dark:text-zinc-400";
  const tileValue = "mt-1 text-lg font-semibold text-zinc-900 dark:text-zinc-50";

  return (
    <main className="flex flex-1 flex-col pb-10">
      <div className="bg-accent-600 px-6 py-10 text-white">
        <div className="mx-auto w-full max-w-md">
          <Link
            href="/neighborhoods"
            className="text-xs font-medium text-white/80 hover:text-white"
          >
            &larr; All neighborhoods
          </Link>
          <h1 className="mt-3 font-serif text-4xl font-medium tracking-tight">{guide.name}</h1>
          <span className="mt-3 inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">
            {guide.borough}
          </span>
        </div>
      </div>

      <div className="mx-auto w-full max-w-md px-6 pt-6">
        <div className="grid grid-cols-3 gap-3">
          <div className={tile}>
            <p className={tileLabel}>{showRent ? "Typical rent" : "Sublets now"}</p>
            <p className={tileValue}>{showRent ? dollars.format(median(prices)) : count}</p>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              {showRent ? `${count} sublets on Vanity` : "on Vanity"}
            </p>
          </div>
          <div className={tile}>
            <p className={tileLabel}>To Midtown</p>
            <p className={tileValue}>{guide.toMidtown}</p>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">by subway</p>
          </div>
          <div className={tile}>
            <p className={tileLabel}>Feels</p>
            <p className="mt-1 text-sm font-semibold leading-snug text-zinc-900 dark:text-zinc-50">
              {guide.feel}
            </p>
          </div>
        </div>

        <h2 className="mb-3 mt-8 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
          Subway lines nearby
        </h2>
        <div className="flex flex-wrap gap-2">
          {guide.lines.map((line) => (
            <SubwayBullet key={line} line={line} />
          ))}
        </div>

        <h2 className="mb-2 mt-8 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
          What it&rsquo;s like
        </h2>
        <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">{guide.about}</p>

        <div className="mt-5 flex flex-wrap gap-2">
          {guide.tags.map((tag) => (
            <span
              key={tag.label}
              className={`rounded-full px-3 py-1 text-xs font-medium ${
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
          className="mt-8 block rounded-xl bg-accent-600 px-4 py-3 text-center text-base font-semibold text-white transition-colors hover:bg-accent-700"
        >
          {count > 0
            ? `See ${count} ${count === 1 ? "sublet" : "sublets"} in ${guide.name}`
            : `Browse sublets in ${guide.name}`}
        </Link>

        <p className="mt-3 text-center text-xs text-zinc-500 dark:text-zinc-400">
          Commute times and subway lines are rough guides. Check the MTA app for current service.
        </p>

        <h2 className="mb-3 mt-10 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
          More in {guide.borough}
        </h2>
        <div className="flex flex-wrap gap-2">
          {sameBorough.map((g) => (
            <Link
              key={g.name}
              href={guidePath(g.name)}
              className="rounded-full border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              {g.name}
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
