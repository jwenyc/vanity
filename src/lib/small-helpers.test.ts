import { describe, expect, it } from "vitest";
import { cleanAmenities } from "./amenities";
import { contactInfoWarning, findContactInfo } from "./contact-filter";
import { formatBedBath, formatPrice } from "./format";
import { safeNextPath } from "./safe-next-path";

describe("safeNextPath (stops sign-in redirects to other sites)", () => {
  it("allows on-site paths", () => {
    expect(safeNextPath("/listings/abc?x=1")).toBe("/listings/abc?x=1");
  });

  it("falls back to home for anything else", () => {
    expect(safeNextPath(null)).toBe("/");
    expect(safeNextPath("")).toBe("/");
    expect(safeNextPath("https://evil.example")).toBe("/");
    expect(safeNextPath("//evil.example")).toBe("/");
    expect(safeNextPath("listings")).toBe("/");
  });
});

describe("findContactInfo (keeps messages on-site and flags scams)", () => {
  it("flags email addresses and phone numbers", () => {
    expect(findContactInfo("write me at sam@school.edu")).toBe("email");
    expect(findContactInfo("call 917-555-0142 anytime")).toBe("phone");
  });

  it("flags scam payment methods", () => {
    expect(findContactInfo("please send a wire transfer")).toBe("scam_payment");
    expect(findContactInfo("pay with gift cards")).toBe("scam_payment");
  });

  it("lets ordinary messages through, including prices and dates", () => {
    expect(findContactInfo("Is the room still available June 1 for $2,400?")).toBeNull();
    expect(findContactInfo("See you at 5pm")).toBeNull();
  });

  it("has a warning for every kind", () => {
    for (const kind of ["email", "phone", "scam_payment"] as const) {
      expect(contactInfoWarning(kind).length).toBeGreaterThan(10);
    }
  });
});

describe("formatting", () => {
  it("formats prices", () => {
    expect(formatPrice(2400)).toBe("$2,400/mo");
  });

  it("describes bedrooms and bathrooms", () => {
    expect(formatBedBath(0, 1)).toBe("Studio · 1 bath");
    expect(formatBedBath(1, 1)).toBe("1 bed · 1 bath");
    expect(formatBedBath(3, 2)).toBe("3 beds · 2 baths");
  });
});

describe("cleanAmenities", () => {
  it("drops unknown and non-text values and de-duplicates", () => {
    expect(cleanAmenities(["gym", 5, null, "nope", "gym"])).toEqual(["gym"]);
  });
});
