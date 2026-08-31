import type { Listing } from "@/lib/supabase/types";

// A listing not yet approved by manual review never reaches search, so we
// show that state distinctly from the host-facing status field.
export function ListingStatusBadge({
  approved,
  status,
  onPhoto = false,
}: {
  approved: boolean;
  status: Listing["status"];
  /** Sitting directly on top of a photo needs its own higher-contrast
   * treatment — the normal light-tint pill nearly disappears against a
   * bright image. */
  onPhoto?: boolean;
}) {
  if (!approved) {
    return (
      <span
        className={
          onPhoto
            ? "inline-flex items-center rounded-full bg-amber-950/85 px-3 py-1 text-xs font-semibold text-amber-100"
            : "inline-flex items-center rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-400 dark:ring-amber-500/30"
        }
      >
        Pending review
      </span>
    );
  }

  const styles: Record<Listing["status"], string> = {
    active:
      "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-500/30",
    booked:
      "bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/10 dark:text-blue-400 dark:ring-blue-500/30",
    expired:
      "bg-zinc-100 text-zinc-500 ring-zinc-500/20 dark:bg-zinc-500/10 dark:text-zinc-400 dark:ring-zinc-500/30",
  };

  const onPhotoStyles: Record<Listing["status"], string> = {
    active: "bg-emerald-950/85 text-emerald-100",
    booked: "bg-blue-950/85 text-blue-100",
    expired: "bg-zinc-950/85 text-zinc-200",
  };

  const labels: Record<Listing["status"], string> = {
    active: "Active",
    booked: "Booked",
    expired: "Expired",
  };

  return (
    <span
      className={
        onPhoto
          ? `inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${onPhotoStyles[status]}`
          : `inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${styles[status]}`
      }
    >
      {labels[status]}
    </span>
  );
}
