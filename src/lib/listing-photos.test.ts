import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  MAX_LISTING_PHOTOS,
  parsePhotoUrls,
  pathsWithThumbnails,
  storagePathFromUrl,
  thumbnailPath,
  thumbnailUrl,
} from "./listing-photos";

const BASE = "https://example.supabase.co";
const USER = "user-123";
const own = (file: string) => `${BASE}/storage/v1/object/public/listing-photos/${USER}/${file}`;

function form(urls: string[]): FormData {
  const data = new FormData();
  for (const url of urls) data.append("photo_urls", url);
  return data;
}

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", BASE);
});

describe("parsePhotoUrls", () => {
  it("keeps the submitted order (first photo is the cover)", () => {
    const result = parsePhotoUrls(form([own("b.jpg"), own("a.jpg")]), USER);
    expect(result).toEqual({ urls: [own("b.jpg"), own("a.jpg")] });
  });

  it("drops blanks and duplicates", () => {
    const result = parsePhotoUrls(form([own("a.jpg"), "  ", own("a.jpg")]), USER);
    expect(result).toEqual({ urls: [own("a.jpg")] });
  });

  it("rejects a photo from another user's folder", () => {
    const other = `${BASE}/storage/v1/object/public/listing-photos/someone-else/a.jpg`;
    expect(parsePhotoUrls(form([other]), USER)).toHaveProperty("error");
  });

  it("rejects URLs on other sites", () => {
    expect(parsePhotoUrls(form(["https://evil.example/a.jpg"]), USER)).toHaveProperty("error");
  });

  it("rejects path tricks", () => {
    expect(parsePhotoUrls(form([own("../someone-else/a.jpg")]), USER)).toHaveProperty("error");
  });

  it("allows up to the maximum and rejects one more", () => {
    const ok = Array.from({ length: MAX_LISTING_PHOTOS }, (_, i) => own(`${i}.jpg`));
    expect(parsePhotoUrls(form(ok), USER)).toHaveProperty("urls");
    expect(parsePhotoUrls(form([...ok, own("extra.jpg")]), USER)).toHaveProperty("error");
  });

  it("accepts an empty list", () => {
    expect(parsePhotoUrls(form([]), USER)).toEqual({ urls: [] });
  });
});

describe("storagePathFromUrl", () => {
  it("returns the path inside the bucket", () => {
    expect(storagePathFromUrl(own("a.jpg"))).toBe(`${USER}/a.jpg`);
  });

  it("ignores a query string", () => {
    expect(storagePathFromUrl(`${own("a.jpg")}?t=1`)).toBe(`${USER}/a.jpg`);
  });

  it("returns null for URLs outside the bucket", () => {
    expect(storagePathFromUrl("https://example.com/a.jpg")).toBeNull();
  });
});

describe("thumbnails", () => {
  it("adds -thumb before the extension", () => {
    expect(thumbnailUrl("https://x.test/a/abc.jpg")).toBe("https://x.test/a/abc-thumb.jpg");
    expect(thumbnailPath("u/abc.jpg")).toBe("u/abc-thumb.jpg");
  });

  it("keeps a query string on the URL", () => {
    expect(thumbnailUrl("https://x.test/abc.jpg?v=2")).toBe("https://x.test/abc-thumb.jpg?v=2");
  });

  it("leaves non-JPEGs and existing thumbnails alone", () => {
    expect(thumbnailUrl("https://x.test/abc.png")).toBe("https://x.test/abc.png");
    expect(thumbnailUrl("https://x.test/abc-thumb.jpg")).toBe("https://x.test/abc-thumb.jpg");
    expect(thumbnailPath("u/abc.png")).toBeUndefined();
  });

  it("deletes a photo together with its small copy", () => {
    expect(pathsWithThumbnails(["u/a.jpg", "u/b.png"])).toEqual([
      "u/a.jpg",
      "u/a-thumb.jpg",
      "u/b.png",
    ]);
  });
});
