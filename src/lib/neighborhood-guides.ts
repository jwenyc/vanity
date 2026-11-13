// Written guides for the neighborhoods people search most. Names must match
// POPULAR_NEIGHBORHOODS_BY_BOROUGH exactly (that is how a listing's
// neighborhood finds its guide).
//
// This copy was written from general knowledge, not from live transit data:
// subway service and commute times change, so times are deliberately given as
// rough ranges and the lines list the main trains, not every station. It should
// be read by someone who knows the area before being relied on.

export type Borough = "Manhattan" | "Brooklyn" | "Queens";

export interface GuideTag {
  label: string;
  /** "good" shows green; "note" shows amber (a trade-off worth knowing). */
  tone: "good" | "note";
}

export interface NeighborhoodGuide {
  name: string;
  borough: Borough;
  /** Main subway lines serving the area. */
  lines: string[];
  /** A few words on the feel of the area, e.g. "Quiet, leafy". */
  feel: string;
  /** Rough subway time to Midtown, e.g. "15-20 min". */
  toMidtown: string;
  /** Two or three sentences on what living there is like. */
  about: string;
  tags: GuideTag[];
}

const good = (label: string): GuideTag => ({ label, tone: "good" });
const note = (label: string): GuideTag => ({ label, tone: "note" });

export const NEIGHBORHOOD_GUIDES: NeighborhoodGuide[] = [
  // ---------------------------------------------------------------- Manhattan
  {
    name: "East Village",
    borough: "Manhattan",
    lines: ["6", "L", "N", "R", "W", "F", "M"],
    feel: "Lively, late nights",
    toMidtown: "15-25 min",
    about:
      "Bars, tiny restaurants, record shops, and a busy street life that runs late. Many buildings are older walk-ups, and the streets can be loud on weekend nights.",
    tags: [good("Nightlife"), good("Great food"), note("Can be loud"), note("Mostly walk-ups")],
  },
  {
    name: "West Village",
    borough: "Manhattan",
    lines: ["1", "A", "C", "E", "B", "D", "F", "M"],
    feel: "Quiet, leafy",
    toMidtown: "15-20 min",
    about:
      "Tree-lined streets, small restaurants, and a quiet feel for Manhattan. Mostly townhouses and smaller buildings, so there are fewer big doorman buildings.",
    tags: [good("Walkable"), good("Great food"), note("Pricier than most")],
  },
  {
    name: "Greenwich Village",
    borough: "Manhattan",
    lines: ["A", "C", "E", "B", "D", "F", "M", "N", "R", "W", "6"],
    feel: "Busy, collegiate",
    toMidtown: "10-20 min",
    about:
      "Home to NYU and Washington Square Park, so it is full of students, cafes, and live music. Lots of subway lines meet here, which makes getting anywhere easy.",
    tags: [good("Great transit"), good("Parks"), note("Crowded")],
  },
  {
    name: "Chelsea",
    borough: "Manhattan",
    lines: ["1", "2", "3", "A", "C", "E", "F", "M", "L"],
    feel: "Polished, artsy",
    toMidtown: "10-15 min",
    about:
      "Art galleries, the High Line, and Chelsea Market, with a mix of newer buildings and brownstones. It sits close to both Midtown and the Village.",
    tags: [good("Close to offices"), good("High Line"), note("Pricey")],
  },
  {
    name: "Chinatown",
    borough: "Manhattan",
    lines: ["6", "J", "Z", "N", "Q", "R", "W", "B", "D"],
    feel: "Busy, food-focused",
    toMidtown: "20-25 min",
    about:
      "Markets, dim sum, and bakeries on nearly every block, with some of the more affordable rents in lower Manhattan. Streets are crowded and many buildings are older walk-ups.",
    tags: [good("Great food"), good("More affordable"), note("Crowded")],
  },
  {
    name: "Lower East Side",
    borough: "Manhattan",
    lines: ["F", "J", "M", "Z", "B", "D"],
    feel: "Energetic, nightlife",
    toMidtown: "20-25 min",
    about:
      "Bars, music venues, and restaurants packed close together, with a mix of old tenements and new glass buildings. Great if you like being out late, less so if you want quiet.",
    tags: [good("Nightlife"), good("Great food"), note("Noisy at night")],
  },
  {
    name: "Murray Hill",
    borough: "Manhattan",
    lines: ["6", "4", "5", "7", "S"],
    feel: "Social, practical",
    toMidtown: "5-10 min",
    about:
      "Popular with recent grads for its relatively reasonable rents and an easy walk to many Midtown offices. Expect a lot of roommates and a lively bar scene.",
    tags: [good("Close to offices"), good("Popular with recent grads"), note("Fewer sights nearby")],
  },
  {
    name: "Gramercy",
    borough: "Manhattan",
    lines: ["6", "L", "N", "Q", "R", "W", "4", "5"],
    feel: "Calm, residential",
    toMidtown: "10-15 min",
    about:
      "A calmer pocket around Gramercy Park and next to Union Square, with good restaurants and plenty of train options. Quieter in the evenings than the Villages.",
    tags: [good("Quiet"), good("Great transit"), note("Pricier")],
  },
  {
    name: "Midtown",
    borough: "Manhattan",
    lines: ["1", "2", "3", "A", "C", "E", "B", "D", "F", "M", "N", "Q", "R", "W", "7", "4", "5", "6"],
    feel: "Busy, office-heavy",
    toMidtown: "0-10 min",
    about:
      "The center of the city, with the shortest walk to most offices and nearly every subway line. It is busy and touristy, and it can feel less like a neighborhood than other areas.",
    tags: [good("Walk to work"), good("Every subway line"), note("Touristy")],
  },
  {
    name: "Upper East Side",
    borough: "Manhattan",
    lines: ["4", "5", "6", "Q"],
    feel: "Quiet, residential",
    toMidtown: "15-25 min",
    about:
      "Museums, Central Park, and calm tree-lined blocks. Fewer subway lines serve the east side, but the express trains on Lexington are quick, and rents tend to be easier than downtown.",
    tags: [good("Quiet"), good("Parks and museums"), note("Fewer subway lines")],
  },
  {
    name: "Upper West Side",
    borough: "Manhattan",
    lines: ["1", "2", "3", "A", "B", "C"],
    feel: "Relaxed, family-friendly",
    toMidtown: "15-20 min",
    about:
      "Pre-war buildings, Riverside Park, and Central Park on either side. It has a settled, neighborhood feel and strong subway access along the west side.",
    tags: [good("Parks"), good("Great transit"), note("Quiet nightlife")],
  },
  {
    name: "Financial District",
    borough: "Manhattan",
    lines: ["1", "2", "3", "4", "5", "A", "C", "E", "J", "Z", "R", "W"],
    feel: "Quiet evenings",
    toMidtown: "15-25 min",
    about:
      "Lots of newer rental buildings, many with gyms and rooftops, and an easy commute if you work downtown. It is busy on weekdays and noticeably quiet on weekends.",
    tags: [good("Newer buildings"), good("Near Wall Street"), note("Quiet weekends")],
  },
  {
    name: "SoHo",
    borough: "Manhattan",
    lines: ["6", "N", "R", "W", "B", "D", "F", "M", "C", "E"],
    feel: "Stylish, busy",
    toMidtown: "15-20 min",
    about:
      "Cobblestone streets, boutiques, and cast-iron buildings. It is one of the pricier parts of the city and gets crowded with shoppers, especially on weekends.",
    tags: [good("Great transit"), good("Shopping and dining"), note("Very pricey")],
  },
  {
    name: "NoHo",
    borough: "Manhattan",
    lines: ["6", "B", "D", "F", "M", "N", "R", "W"],
    feel: "Quiet, upscale",
    toMidtown: "15-20 min",
    about:
      "A small area between the East Village and SoHo with a quieter feel than either. Good transit, good coffee, and not many apartments, so places go quickly.",
    tags: [good("Great transit"), good("Quieter than SoHo"), note("Pricey")],
  },
  {
    name: "Tribeca",
    borough: "Manhattan",
    lines: ["1", "2", "3", "A", "C", "E"],
    feel: "Calm, upscale",
    toMidtown: "15-20 min",
    about:
      "Converted lofts, wide quiet streets, and a family-friendly feel. One of the most expensive neighborhoods in the city, with fewer casual bars and fewer budget options.",
    tags: [good("Quiet"), good("Spacious lofts"), note("Very pricey")],
  },
  {
    name: "Hell's Kitchen",
    borough: "Manhattan",
    lines: ["A", "C", "E", "1", "2", "3", "7", "N", "Q", "R", "W"],
    feel: "Lively, convenient",
    toMidtown: "5-10 min",
    about:
      "Ninth Avenue is lined with restaurants and bars, and it is a short walk to Midtown and the theater district. Rents are usually lower than the neighborhoods farther south.",
    tags: [good("Great food"), good("Close to offices"), good("Nightlife")],
  },
  {
    name: "Harlem",
    borough: "Manhattan",
    lines: ["2", "3", "A", "B", "C", "D", "4", "5", "6"],
    feel: "Cultural, spacious",
    toMidtown: "20-30 min",
    about:
      "Rich in music, history, and food, with more space for the money than lower Manhattan. The commute is longer, but express trains make it manageable.",
    tags: [good("More space for the price"), good("Culture and food"), note("Longer commute")],
  },
  {
    name: "Washington Heights",
    borough: "Manhattan",
    lines: ["1", "A", "C"],
    feel: "Relaxed, neighborhoody",
    toMidtown: "30-40 min",
    about:
      "Big hilly parks, river views, and great Dominican food. Rents are lower than most of Manhattan, in exchange for a longer ride into Midtown.",
    tags: [good("Affordable"), good("Parks"), note("Longer commute")],
  },
  {
    name: "Inwood",
    borough: "Manhattan",
    lines: ["1", "A"],
    feel: "Quiet, green",
    toMidtown: "35-45 min",
    about:
      "The northern tip of Manhattan, next to Inwood Hill Park and the river. Quiet and some of the more affordable rents on the island, but a long way from most offices.",
    tags: [good("Affordable"), good("Parks"), note("Far from Midtown")],
  },

  // ----------------------------------------------------------------- Brooklyn
  {
    name: "Williamsburg",
    borough: "Brooklyn",
    lines: ["L", "J", "M", "Z", "G"],
    feel: "Trendy, social",
    toMidtown: "25-35 min",
    about:
      "Bars, music venues, vintage shops, and a waterfront with skyline views. It is the Brooklyn neighborhood closest to the Manhattan scene, and priced like it.",
    tags: [good("Nightlife"), good("Waterfront"), note("Pricey for Brooklyn")],
  },
  {
    name: "Park Slope",
    borough: "Brooklyn",
    lines: ["F", "G", "R", "2", "3"],
    feel: "Quiet, family-friendly",
    toMidtown: "30-40 min",
    about:
      "Brownstone blocks, Prospect Park, and a calm, residential feel with a good food scene on Fifth and Seventh Avenues. Better if you want peace over nightlife.",
    tags: [good("Quiet"), good("Parks"), note("Quiet nightlife")],
  },
  {
    name: "Greenpoint",
    borough: "Brooklyn",
    lines: ["G"],
    feel: "Calm, waterfront",
    toMidtown: "35-50 min",
    about:
      "Cafes, bakeries, and a Polish neighborhood feel, with a waterfront walk. The G train does not go into Manhattan, so many people transfer or take the ferry.",
    tags: [good("Quiet"), good("Waterfront"), note("Limited subway")],
  },
  {
    name: "Bushwick",
    borough: "Brooklyn",
    lines: ["L", "M", "J", "Z"],
    feel: "Artsy, energetic",
    toMidtown: "35-50 min",
    about:
      "Street art, warehouse venues, and creative spaces, with a younger crowd and some of the better rents for shared apartments. A longer ride into Manhattan.",
    tags: [good("Nightlife"), good("Affordable"), note("Longer commute")],
  },
  {
    name: "Bed-Stuy",
    borough: "Brooklyn",
    lines: ["A", "C", "G", "J", "Z"],
    feel: "Rooted, community-driven",
    toMidtown: "35-45 min",
    about:
      "Rows of historic brownstones, tight-knit blocks, and a growing food and coffee scene. More affordable than neighborhoods closer to the river.",
    tags: [good("Affordable"), good("Historic brownstones"), note("Longer commute")],
  },
  {
    name: "DUMBO",
    borough: "Brooklyn",
    lines: ["A", "C", "F", "2", "3"],
    feel: "Scenic, polished",
    toMidtown: "20-30 min",
    about:
      "Cobblestone streets under the Manhattan Bridge, waterfront parks, and many tech and creative offices. Beautiful views, but pricey and busy with visitors on weekends.",
    tags: [good("Skyline views"), good("Waterfront"), note("Touristy"), note("Pricey")],
  },
  {
    name: "Crown Heights",
    borough: "Brooklyn",
    lines: ["2", "3", "4", "5", "A", "C", "S"],
    feel: "Diverse, friendly",
    toMidtown: "30-40 min",
    about:
      "Caribbean food, the Brooklyn Museum and Botanic Garden nearby, and a wide mix of long-time residents and newcomers. More affordable than neighboring Park Slope.",
    tags: [good("Affordable"), good("Diverse food"), good("Parks nearby")],
  },
  {
    name: "Fort Greene",
    borough: "Brooklyn",
    lines: ["G", "C", "B", "Q", "R", "2", "3", "4", "5"],
    feel: "Charming, convenient",
    toMidtown: "25-35 min",
    about:
      "A park, brownstones, and the Brooklyn Academy of Music, with several subway lines close by. Cafes and restaurants fill the main streets, and it feels settled.",
    tags: [good("Great transit"), good("Parks"), good("Charming")],
  },

  // ------------------------------------------------------------------- Queens
  {
    name: "Astoria",
    borough: "Queens",
    lines: ["N", "W"],
    feel: "Easygoing, food-rich",
    toMidtown: "20-30 min",
    about:
      "Famous for Greek food, beer gardens, and Astoria Park on the river. Rents are lower than in Manhattan or Williamsburg, and the N and W run straight to Midtown.",
    tags: [good("Great food"), good("Affordable"), note("Two main lines")],
  },
  {
    name: "Long Island City",
    borough: "Queens",
    lines: ["7", "N", "W", "E", "M", "R", "G"],
    feel: "Modern, convenient",
    toMidtown: "10-15 min",
    about:
      "Just across the river from Midtown, with newer high-rises that often include gyms and rooftops, and a waterfront park with skyline views. It has less of a classic neighborhood feel.",
    tags: [good("Close to Midtown"), good("Newer buildings"), good("Skyline views")],
  },
  {
    name: "Sunnyside",
    borough: "Queens",
    lines: ["7"],
    feel: "Quiet, down to earth",
    toMidtown: "15-25 min",
    about:
      "Quiet residential streets with courtyards and a good mix of small restaurants. The 7 train gets you to Midtown quickly, and rents are friendlier than Manhattan.",
    tags: [good("Affordable"), good("Quiet"), note("One main line")],
  },
  {
    name: "Jackson Heights",
    borough: "Queens",
    lines: ["7", "E", "F", "M", "R"],
    feel: "Diverse, lively",
    toMidtown: "25-35 min",
    about:
      "One of the most diverse neighborhoods in the country, with outstanding South Asian, Latin American, and Tibetan food. Plenty of subway lines and relatively affordable rents.",
    tags: [good("Great food"), good("Affordable"), good("Diverse")],
  },
];

// "Hell's Kitchen" -> "hells-kitchen", "Bed-Stuy" -> "bed-stuy"
export function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getGuideBySlug(slug: string): NeighborhoodGuide | undefined {
  return NEIGHBORHOOD_GUIDES.find((g) => slugify(g.name) === slug);
}

export function getGuideByName(name: string): NeighborhoodGuide | undefined {
  return NEIGHBORHOOD_GUIDES.find((g) => g.name === name);
}

export function guidePath(name: string): string {
  return `/neighborhoods/${slugify(name)}`;
}

export const BOROUGHS: Borough[] = ["Manhattan", "Brooklyn", "Queens"];
