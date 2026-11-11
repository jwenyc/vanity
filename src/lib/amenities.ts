// The fixed set of amenities a host can tick on a listing. Stored on the
// listing as an array of the short keys below (never free text), so filtering
// is exact and a typo can't create a new "amenity".
//
// Deliberately limited to facts about the unit and building. Anything about
// who may live there (gender, family status, etc.) is left out on purpose:
// housing platforms have to stay clear of that kind of screening.

export interface AmenityGroup {
  label: string;
  items: { key: string; label: string }[];
}

export const AMENITY_GROUPS: AmenityGroup[] = [
  {
    label: "Essentials",
    items: [
      { key: "furnished", label: "Furnished" },
      { key: "utilities_included", label: "Utilities included" },
      { key: "wifi_included", label: "Wi-Fi included" },
      { key: "air_conditioning", label: "Air conditioning" },
      { key: "in_unit_laundry", label: "In-unit laundry" },
      { key: "building_laundry", label: "Laundry in building" },
      { key: "dishwasher", label: "Dishwasher" },
    ],
  },
  {
    label: "Building",
    items: [
      { key: "elevator", label: "Elevator" },
      { key: "doorman", label: "Doorman" },
      { key: "gym", label: "Gym" },
      { key: "outdoor_space", label: "Rooftop or outdoor space" },
    ],
  },
  {
    label: "Living situation",
    items: [
      { key: "pets_allowed", label: "Pets allowed" },
      { key: "roommates_present", label: "Roommates present" },
      { key: "smoke_free", label: "Smoke-free" },
    ],
  },
];

export const AMENITY_LABELS: Record<string, string> = Object.fromEntries(
  AMENITY_GROUPS.flatMap((g) => g.items.map((i) => [i.key, i.label])),
);

const VALID_KEYS = new Set(Object.keys(AMENITY_LABELS));

// Keeps only known keys, drops duplicates, and keeps the display order stable
// regardless of the order a form or URL sent them in.
export function cleanAmenities(values: Iterable<unknown>): string[] {
  const picked = new Set<string>();
  for (const v of values) {
    if (typeof v === "string" && VALID_KEYS.has(v)) picked.add(v);
  }
  return Object.keys(AMENITY_LABELS).filter((key) => picked.has(key));
}
