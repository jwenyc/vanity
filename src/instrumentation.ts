import * as Sentry from "@sentry/nextjs";

// Runs once when the server starts. Node and Edge each get their own
// Sentry.init() call since they're separate runtimes.
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs" || process.env.NEXT_RUNTIME === "edge") {
    Sentry.init({
      dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
      // 1 = capture every request's performance trace. Fine at this
      // project's current traffic; worth turning down once real usage
      // picks up so this doesn't get expensive.
      tracesSampleRate: 1,
    });
  }
}

export const onRequestError = Sentry.captureRequestError;
