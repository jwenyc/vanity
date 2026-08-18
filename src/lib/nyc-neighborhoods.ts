// A starting list for the neighborhood datalist/filter — free text is still
// accepted, this just makes typing faster and keeps entries consistent.
export const NYC_NEIGHBORHOODS = [
  "East Village",
  "West Village",
  "Greenwich Village",
  "Chelsea",
  "Chinatown",
  "Lower East Side",
  "Upper East Side",
  "Upper West Side",
  "Harlem",
  "Washington Heights",
  "Murray Hill",
  "Gramercy",
  "Midtown",
  "Financial District",
  "SoHo",
  "NoHo",
  "Tribeca",
  "Hell's Kitchen",
  "Inwood",
  "Williamsburg",
  "Bushwick",
  "Bed-Stuy",
  "Greenpoint",
  "Park Slope",
  "Crown Heights",
  "Fort Greene",
  "DUMBO",
  "Bay Ridge",
  "Prospect Heights",
  "Sunset Park",
  "Astoria",
  "Long Island City",
  "Sunnyside",
  "Jackson Heights",
  "Flushing",
  "Hoboken, NJ",
  "Jersey City, NJ",
] as const;

// A short, curated subset for quick-filter chips (homepage, etc.), grouped
// by borough — the full list above is still what backs the free-text/
// datalist inputs.
export const POPULAR_NEIGHBORHOODS_BY_BOROUGH = {
  Manhattan: [
    "East Village",
    "Chelsea",
    "Murray Hill",
    "Midtown",
    "Upper East Side",
    "Upper West Side",
    "Financial District",
  ],
  Brooklyn: ["Williamsburg", "Park Slope", "Greenpoint"],
  Queens: ["Astoria", "Long Island City"],
} as const;

export const POPULAR_NEIGHBORHOODS = Object.values(POPULAR_NEIGHBORHOODS_BY_BOROUGH).flat();
