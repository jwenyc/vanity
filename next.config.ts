import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
  experimental: {
    serverActions: {
      // Default is 1MB, which real phone photos blow past instantly.
      // Listing posts can include several 5MB-capped photos at once, so
      // this needs real headroom, not just enough for one avatar.
      bodySizeLimit: "20mb",
    },
  },
};

export default nextConfig;
