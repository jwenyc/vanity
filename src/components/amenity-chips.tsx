import { AMENITY_GROUPS } from "@/lib/amenities";

// Tappable amenity tags, grouped. Each one is a real checkbox hidden behind a
// styled label, so it works in a plain HTML form with no client-side
// JavaScript — the same markup is used for the host's listing form and for
// the Browse filters (where ticked boxes become ?amenities=... in the URL).
export function AmenityChips({
  name = "amenities",
  selected,
}: {
  name?: string;
  selected: readonly string[];
}) {
  const picked = new Set(selected);

  return (
    <div className="flex flex-col gap-3">
      {AMENITY_GROUPS.map((group) => (
        <div key={group.label} className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{group.label}</span>
          <div className="flex flex-wrap gap-1.5">
            {group.items.map((item) => (
              <label key={item.key} className="cursor-pointer">
                <input
                  type="checkbox"
                  name={name}
                  value={item.key}
                  defaultChecked={picked.has(item.key)}
                  className="peer sr-only"
                />
                <span className="inline-block rounded-full border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors peer-checked:border-accent-600 peer-checked:bg-accent-600 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-accent-600/40 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300">
                  {item.label}
                </span>
              </label>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
