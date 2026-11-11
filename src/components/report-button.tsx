"use client";

import { useActionState, useState } from "react";
import { reportListing, reportUser, type ReportFormState } from "@/lib/report-actions";

const REASON_OPTIONS: { value: string; label: string }[] = [
  { value: "scam_or_fraud", label: "Scam or fraud" },
  { value: "inappropriate_content", label: "Inappropriate content" },
  { value: "harassment", label: "Harassment" },
  { value: "fake_listing", label: "Fake listing" },
  { value: "other", label: "Other" },
];

const initialState: ReportFormState = { status: "idle" };

// Used from both the listing detail page (kind="listing") and profile pages
// (kind="user") — same form, different target column on the reports row.
// Submitting never changes anything visible immediately: it just lands in
// the admin review queue, same as a new listing waiting on approval.
export function ReportButton({
  kind,
  targetId,
  label,
}: {
  kind: "listing" | "user";
  targetId: string;
  label: string;
}) {
  const boundAction =
    kind === "listing" ? reportListing.bind(null, targetId) : reportUser.bind(null, targetId);
  const [state, formAction, pending] = useActionState(boundAction, initialState);
  const [open, setOpen] = useState(false);

  if (state.status === "success") {
    return <p className="text-xs text-zinc-500 dark:text-zinc-400">{state.message}</p>;
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-xs text-zinc-500 dark:text-zinc-400 underline-offset-2 hover:text-zinc-600 hover:underline dark:hover:text-zinc-300"
      >
        {label}
      </button>
    );
  }

  return (
    <form
      action={formAction}
      className="flex flex-col gap-2 rounded-xl border border-zinc-200 p-3 dark:border-zinc-800"
    >
      <select
        name="reason"
        required
        defaultValue=""
        className="w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
      >
        <option value="" disabled>
          Why are you reporting this?
        </option>
        {REASON_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <textarea
        name="details"
        rows={2}
        placeholder="Optional details"
        className="w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
      />
      {state.status === "error" && (
        <p className="text-xs text-red-600 dark:text-red-400">{state.message}</p>
      )}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-accent-600 px-2.5 py-1 text-xs font-semibold text-white transition-colors hover:bg-accent-700 disabled:opacity-60"
        >
          {pending ? "Sending…" : "Submit report"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-lg px-2.5 py-1 text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
