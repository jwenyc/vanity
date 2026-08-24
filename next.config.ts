import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs";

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

export default withSentryConfig(nextConfig, {
  org: "vanity-ac",
  project: "javascript-nextjs",
  silent: true,
  // No SENTRY_AUTH_TOKEN configured yet, so source map upload has nothing
  // to authenticate with — disable it outright rather than fail/warn on
  // every build. Errors still get real stack traces from the SDK itself,
  // just against minified code until this is turned on.
  sourcemaps: { disable: true },
});
