"use client";

import * as Sentry from "@sentry/nextjs";
import NextError from "next/error";
import { useEffect } from "react";

// Catches errors that escape the whole app (including layout.tsx itself),
// which regular error.tsx boundaries can't. Reports to Sentry, then falls
// back to Next's built-in error page since this replaces the root layout
// entirely while it's showing.
export default function GlobalError({
  error,
}: {
  error: Error & { digest?: string };
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html>
      <body>
        <NextError statusCode={0} />
      </body>
    </html>
  );
}
