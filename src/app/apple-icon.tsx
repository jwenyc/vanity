import { ImageResponse } from "next/og";
import { VanityMark } from "@/lib/brand-mark";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// iPhone "Add to Home Screen" icon. iOS rounds the corners itself, so this
// is a full square with no radius of its own.
export default function AppleIcon() {
  return new ImageResponse(<VanityMark px={180} radius={0} />, { ...size });
}
