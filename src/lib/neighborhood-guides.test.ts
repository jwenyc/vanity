import { describe, expect, it } from "vitest";
import { SUBWAY_COLORS } from "@/components/subway-bullet";
import {
  NEIGHBORHOOD_GUIDES,
  getGuideByName,
  getGuideBySlug,
  guidePath,
  slugify,
} from "./neighborhood-guides";
import { POPULAR_NEIGHBORHOODS_BY_BOROUGH } from "./nyc-neighborhoods";

describe("slugify", () => {
  it("makes URL-safe slugs", () => {
    expect(slugify("Hell's Kitchen")).toBe("hells-kitchen");
    expect(slugify("Hell’s Kitchen")).toBe("hells-kitchen");
    expect(slugify("Bed-Stuy")).toBe("bed-stuy");
    expect(slugify("Long Island City")).toBe("long-island-city");
  });
});

describe("neighborhood guides", () => {
  it("has a guide for every popular neighborhood, and no extras", () => {
    const popular = Object.values(POPULAR_NEIGHBORHOODS_BY_BOROUGH).flat().sort();
    const guides = NEIGHBORHOOD_GUIDES.map((g) => g.name).sort();
    expect(guides).toEqual(popular);
  });

  it("puts each guide in the same borough as the neighborhood picker", () => {
    for (const [borough, names] of Object.entries(POPULAR_NEIGHBORHOODS_BY_BOROUGH)) {
      for (const name of names) {
        expect(getGuideByName(name)?.borough, name).toBe(borough);
      }
    }
  });

  it("gives every guide a unique slug that resolves back to it", () => {
    const slugs = NEIGHBORHOOD_GUIDES.map((g) => slugify(g.name));
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const guide of NEIGHBORHOOD_GUIDES) {
      expect(getGuideBySlug(slugify(guide.name))).toBe(guide);
      expect(guidePath(guide.name)).toBe(`/neighborhoods/${slugify(guide.name)}`);
    }
  });

  it("only lists subway lines that have a badge color", () => {
    for (const guide of NEIGHBORHOOD_GUIDES) {
      expect(guide.lines.length, guide.name).toBeGreaterThan(0);
      for (const line of guide.lines) {
        expect(SUBWAY_COLORS[line], `${guide.name}: ${line}`).toBeDefined();
      }
    }
  });

  it("is complete: description, feel, commute and tags", () => {
    for (const guide of NEIGHBORHOOD_GUIDES) {
      expect(guide.about.length, guide.name).toBeGreaterThan(40);
      expect(guide.feel, guide.name).not.toBe("");
      expect(guide.toMidtown, guide.name).toMatch(/\d/);
      expect(guide.tags.length, guide.name).toBeGreaterThan(0);
    }
  });

  it("returns undefined for an unknown slug", () => {
    expect(getGuideBySlug("nowhere")).toBeUndefined();
  });
});
