import Link from "next/link";
import { NYC_NEIGHBORHOODS } from "@/lib/nyc-neighborhoods";
import { AmenityChips } from "@/components/amenity-chips";

// Plain GET form — filtering works by navigating to /listings?... so it
// needs zero client-side JavaScript and works the same on any device.
const inputClass =
  "w-full rounded-xl border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-100";
const labelClass = "text-xs font-medium text-zinc-500 dark:text-zinc-400";

export function SearchFilters({
  myDomain,
  selectedAmenities = [],
}: {
  myDomain: string | null;
  selectedAmenities?: string[];
}) {
  return (
    <form method="get" className="flex flex-col gap-3 rounded-2xl bg-white p-5 shadow-card dark:bg-zinc-900">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="neighborhood" className={labelClass}>
          Neighborhood
        </label>
        <input
          id="neighborhood"
          name="neighborhood"
          list="neighborhoods"
          placeholder="Any neighborhood"
          className={inputClass}
        />
        <datalist id="neighborhoods">
          {NYC_NEIGHBORHOODS.map((n) => (
            <option key={n} value={n} />
          ))}
        </datalist>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="domain" className={labelClass}>
          Company / school domain
        </label>
        <input
          id="domain"
          name="domain"
          type="text"
          placeholder="e.g. google.com"
          className={inputClass}
        />
        {myDomain && (
          <Link
            href={`/listings?domain=${encodeURIComponent(myDomain)}`}
            className="self-start text-xs font-medium text-zinc-500 underline hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
          >
            Just show people at {myDomain}
          </Link>
        )}
      </div>

      <details className="group">
        <summary className="cursor-pointer list-none text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50">
          More filters
        </summary>
        <div className="mt-3 flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="minPrice" className={labelClass}>
                Min price
              </label>
              <input
                id="minPrice"
                name="minPrice"
                type="number"
                min={0}
                placeholder="$0"
                className={inputClass}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="maxPrice" className={labelClass}>
                Max price
              </label>
              <input
                id="maxPrice"
                name="maxPrice"
                type="number"
                min={0}
                placeholder="Any"
                className={inputClass}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="from" className={labelClass}>
                Move in
              </label>
              <input id="from" name="from" type="date" className={inputClass} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="to" className={labelClass}>
                Move out
              </label>
              <input id="to" name="to" type="date" className={inputClass} />
            </div>
          </div>
        </div>
      </details>

      <details className="group" open={selectedAmenities.length > 0}>
        <summary className="cursor-pointer list-none text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50">
          Amenities{selectedAmenities.length > 0 ? ` (${selectedAmenities.length})` : ""}
        </summary>
        <div className="mt-3">
          <AmenityChips selected={selectedAmenities} />
          <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">Listings must have everything you pick.</p>
        </div>
      </details>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="sort" className={labelClass}>
          Sort by
        </label>
        <select id="sort" name="sort" defaultValue="newest" className={inputClass}>
          <option value="newest">Newest</option>
          {myDomain && <option value="company_first">My company first ({myDomain})</option>}
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
        </select>
      </div>

      <div className="mt-1 flex gap-2">
        <button
          type="submit"
          className="flex-1 rounded-xl bg-accent-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-700"
        >
          Search
        </button>
        <Link
          href="/listings"
          className="rounded-xl border border-zinc-300 px-4 py-2.5 text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:border-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-50"
        >
          Clear
        </Link>
      </div>
    </form>
  );
}
