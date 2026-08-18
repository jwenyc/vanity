"use client";

import { useActionState, useState } from "react";
import { submitReview, type SubmitReviewState } from "./review-actions";

const initialState: SubmitReviewState = { status: "idle" };

export function ReviewForm({ threadId, otherRole }: { threadId: string; otherRole: string }) {
  const boundAction = submitReview.bind(null, threadId);
  const [state, formAction, pending] = useActionState(boundAction, initialState);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);

  return (
    <form
      action={formAction}
      className="flex flex-col gap-3 rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800"
    >
      <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
        How was your experience with this {otherRole.toLowerCase()}?
      </p>

      <input type="hidden" name="rating" value={rating} />
      <div className="flex gap-1" onMouseLeave={() => setHoverRating(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setRating(n)}
            onMouseEnter={() => setHoverRating(n)}
            aria-label={`${n} star${n === 1 ? "" : "s"}`}
            className={`text-2xl leading-none transition-colors ${
              n <= (hoverRating || rating)
                ? "text-amber-400"
                : "text-zinc-300 dark:text-zinc-700"
            }`}
          >
            ★
          </button>
        ))}
      </div>

      <textarea
        name="body"
        rows={3}
        placeholder="Optional — share more about how it went"
        className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-100"
      />

      {state.status === "error" && (
        <p className="text-xs text-red-600 dark:text-red-400">{state.message}</p>
      )}

      <button
        type="submit"
        disabled={pending || rating === 0}
        className="self-start rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-700 disabled:opacity-60 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
      >
        {pending ? "Submitting…" : "Submit review"}
      </button>
      <p className="text-xs text-zinc-400">
        Your review stays hidden until the {otherRole.toLowerCase()} leaves one too.
      </p>
    </form>
  );
}
