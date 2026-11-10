"use client";

import { useState, useTransition } from "react";
import { setListingApproved } from "./actions";

// Approve/Unapprove with visible feedback: the button says what it is doing
// while the request runs, and a failure shows up right under it instead of
// the click appearing to do nothing.
export function ApprovalButton({
  listingId,
  approved,
  label,
}: {
  listingId: string;
  approved: boolean;
  label?: string;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-start gap-1">
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          setError(null);
          startTransition(async () => {
            const result = await setListingApproved(listingId, !approved);
            if (!result.ok) setError(result.error);
          });
        }}
        className="rounded-lg border border-zinc-300 px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-60 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
      >
        {pending ? (approved ? "Unapproving…" : "Approving…") : (label ?? (approved ? "Unapprove" : "Approve"))}
      </button>
      {error && <span className="max-w-48 text-xs text-red-600 dark:text-red-400">{error}</span>}
    </div>
  );
}
