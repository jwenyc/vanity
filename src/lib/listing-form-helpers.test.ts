import { describe, expect, it } from "vitest";
import { parseListingFields } from "./listing-form-helpers";

function form(overrides: Record<string, string> = {}, amenities: string[] = []): FormData {
  const data = new FormData();
  const values: Record<string, string> = {
    neighborhood: "West Village",
    price_monthly: "2400",
    start_date: "2027-06-01",
    end_date: "2027-08-15",
    bedrooms: "1",
    bathrooms: "1",
    description: "Sunny room near the 1 train.",
    landlord_aware: "yes",
    ...overrides,
  };
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  for (const a of amenities) data.append("amenities", a);
  return data;
}

describe("parseListingFields", () => {
  it("accepts a valid listing", () => {
    const result = parseListingFields(form());
    expect(result).toEqual({
      fields: {
        neighborhood: "West Village",
        price_monthly: 2400,
        start_date: "2027-06-01",
        end_date: "2027-08-15",
        bedrooms: 1,
        bathrooms: 1,
        description: "Sunny room near the 1 train.",
        landlord_aware: "yes",
        amenities: [],
      },
    });
  });

  it("requires a neighborhood and a description", () => {
    expect(parseListingFields(form({ neighborhood: "  " }))).toHaveProperty("error");
    expect(parseListingFields(form({ description: "" }))).toHaveProperty("error");
  });

  it("rejects a zero, negative or non-numeric price", () => {
    for (const price of ["0", "-50", "abc", ""]) {
      expect(parseListingFields(form({ price_monthly: price })), price).toHaveProperty("error");
    }
  });

  it("requires both dates and an end after the start", () => {
    expect(parseListingFields(form({ start_date: "" }))).toHaveProperty("error");
    expect(parseListingFields(form({ end_date: "" }))).toHaveProperty("error");
    expect(parseListingFields(form({ end_date: "2027-06-01" }))).toHaveProperty("error");
    expect(parseListingFields(form({ end_date: "2027-05-01" }))).toHaveProperty("error");
  });

  it("allows a studio (0 bedrooms) but not negative rooms", () => {
    expect(parseListingFields(form({ bedrooms: "0" }))).toHaveProperty("fields");
    expect(parseListingFields(form({ bedrooms: "-1" }))).toHaveProperty("error");
    expect(parseListingFields(form({ bathrooms: "-1" }))).toHaveProperty("error");
  });

  it("falls back to 'unspecified' for an unknown landlord answer", () => {
    const result = parseListingFields(form({ landlord_aware: "maybe" }));
    expect("fields" in result && result.fields.landlord_aware).toBe("unspecified");
  });

  it("keeps only real amenities, in a fixed order", () => {
    const result = parseListingFields(form({}, ["wifi_included", "bogus", "furnished", "furnished"]));
    expect("fields" in result && result.fields.amenities).toEqual(["furnished", "wifi_included"]);
  });
});
