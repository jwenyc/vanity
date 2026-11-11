import { AMENITY_LABELS } from "@/lib/amenities";

// "What's included" on a listing page: a check-marked list of whatever the
// host ticked. Renders nothing for listings with none ticked (all the ones
// posted before amenities existed), rather than an empty heading.
export function AmenityList({ amenities }: { amenities: readonly string[] }) {
  const items = amenities.filter((key) => AMENITY_LABELS[key]);
  if (items.length === 0) return null;

  return (
    <div className="mt-6">
      <h2 className="mb-2.5 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
        What&apos;s included
      </h2>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-2 text-sm text-zinc-700 dark:text-zinc-300">
        {items.map((key) => (
          <li key={key} className="flex items-center gap-2">
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 flex-none text-emerald-600 dark:text-emerald-400"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
            {AMENITY_LABELS[key]}
          </li>
        ))}
      </ul>
    </div>
  );
}

// Compact tags for listing cards: the first couple, then a "+ N" for the rest.
export function AmenityTags({
  amenities,
  max = 2,
}: {
  amenities: readonly string[];
  max?: number;
}) {
  const items = amenities.filter((key) => AMENITY_LABELS[key]);
  if (items.length === 0) return null;

  const shown = items.slice(0, max);
  const extra = items.length - shown.length;
  const tagClass =
    "rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300";

  return (
    <div className="flex flex-wrap gap-1.5">
      {shown.map((key) => (
        <span key={key} className={tagClass}>
          {AMENITY_LABELS[key]}
        </span>
      ))}
      {extra > 0 && <span className={tagClass}>+ {extra}</span>}
    </div>
  );
}
