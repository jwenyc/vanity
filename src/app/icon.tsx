import { ImageResponse } from "next/og";
import { VanityMark } from "@/lib/brand-mark";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

// Browser tab icon.
export default function Icon() {
  return new ImageResponse(<VanityMark px={64} />, { ...size });
}
