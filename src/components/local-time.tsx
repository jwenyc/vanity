"use client";

import { useSyncExternalStore } from "react";
import { formatDateTime } from "@/lib/format";

const subscribe = () => () => {};

// Shows a timestamp in the viewer's own time zone. The server has no idea
// what zone the viewer is in (it runs in UTC), so it renders New York time
// as a sensible first paint, and the browser swaps in the real local time
// as soon as the page loads. useSyncExternalStore is what lets the server
// and browser render different text here without a hydration mismatch.
export function LocalDateTime({ iso }: { iso: string }) {
  const text = useSyncExternalStore(
    subscribe,
    () => formatDateTime(iso),
    () => formatDateTime(iso, "America/New_York"),
  );
  return <time dateTime={iso}>{text}</time>;
}
