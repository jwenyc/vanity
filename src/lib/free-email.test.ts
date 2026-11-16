import { describe, expect, it } from "vitest";
import { isPersonalEmailDomain } from "./free-email";

describe("isPersonalEmailDomain", () => {
  it("recognizes common free providers", () => {
    for (const d of ["gmail.com", "Gmail.com", "icloud.com", "protonmail.com", "aol.com"]) {
      expect(isPersonalEmailDomain(d), d).toBe(true);
    }
  });

  it("recognizes country variants of big providers", () => {
    for (const d of ["yahoo.com", "yahoo.co.uk", "hotmail.com", "hotmail.fr", "outlook.com", "live.com"]) {
      expect(isPersonalEmailDomain(d), d).toBe(true);
    }
  });

  it("treats schools and companies as verified domains", () => {
    for (const d of ["columbia.edu", "nyu.edu", "google.com", "goldmansachs.com", "some-startup.io"]) {
      expect(isPersonalEmailDomain(d), d).toBe(false);
    }
  });

  it("does not match look-alikes", () => {
    expect(isPersonalEmailDomain("notgmail.com")).toBe(false);
    expect(isPersonalEmailDomain("gmail.com.evil.io")).toBe(false);
    expect(isPersonalEmailDomain("outlook.evil.com")).toBe(false);
  });

  it("handles missing values", () => {
    expect(isPersonalEmailDomain(null)).toBe(false);
    expect(isPersonalEmailDomain("")).toBe(false);
  });
});
