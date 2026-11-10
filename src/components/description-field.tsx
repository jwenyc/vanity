"use client";

import { useState, useTransition } from "react";
import { generateDescription } from "@/lib/generate-description";

const inputClass =
  "w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-base text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-100";
const labelClass = "text-sm font-medium text-zinc-700 dark:text-zinc-300";

// The "Write it for me" AI helper is switched off for now (it needs an
// Anthropic API key configured on the live site, and costs a small amount per
// use). Flip this to true to bring the button and its panel back; nothing else
// has to change.
const AI_ASSIST_ENABLED = false;

// Lives inside the listing form (new or edit) as the description field, plus
// an optional AI-assist flow: the host jots quick, rough notes, Claude turns
// them into a polished 2-4 sentence description, and the result lands in
// the same textarea the form already submits — still editable before saving.
export function DescriptionField({
  formId,
  defaultValue = "",
}: {
  /** id of the surrounding <form>, so this can read the neighborhood/price/
   * bed/bath fields for context without lifting all of them into shared
   * React state. */
  formId: string;
  defaultValue?: string;
}) {
  const [value, setValue] = useState(defaultValue);
  const [notes, setNotes] = useState("");
  const [assistOpen, setAssistOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const handleGenerate = () => {
    setError(null);
    startTransition(async () => {
      const form = document.getElementById(formId) as HTMLFormElement | null;
      const fd = form ? new FormData(form) : null;

      const result = await generateDescription({
        notes,
        neighborhood: fd?.get("neighborhood")?.toString() || undefined,
        priceMonthly: fd?.get("price_monthly")?.toString() || undefined,
        bedrooms: fd?.get("bedrooms")?.toString() || undefined,
        bathrooms: fd?.get("bathrooms")?.toString() || undefined,
      });

      if (result.status === "error") {
        setError(result.message ?? "Something went wrong.");
        return;
      }

      if (result.description) {
        setValue(result.description);
        setAssistOpen(false);
        setNotes("");
      }
    });
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <label htmlFor="description" className={labelClass}>
          Description
        </label>
        {AI_ASSIST_ENABLED && (
          <button
            type="button"
            onClick={() => setAssistOpen((open) => !open)}
            className="flex items-center gap-1 text-xs font-semibold text-accent-700 hover:underline dark:text-accent-300"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-3.5 w-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.34 6.34l2.83 2.83M14.83 14.83l2.83 2.83M6.34 17.66l2.83-2.83M14.83 9.17l2.83-2.83" />
            </svg>
            Write it for me
          </button>
        )}
      </div>

      {AI_ASSIST_ENABLED && assistOpen && (
        <div className="flex flex-col gap-2 rounded-xl bg-accent-50 p-3 dark:bg-accent-900/20">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            placeholder="Quick notes — roommates, vibe, what's included, anything worth knowing…"
            className={inputClass}
          />
          {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
          <button
            type="button"
            onClick={handleGenerate}
            disabled={pending || !notes.trim()}
            className="self-start rounded-lg bg-accent-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-accent-700 disabled:opacity-60"
          >
            {pending ? "Writing…" : "Generate description"}
          </button>
        </div>
      )}

      <textarea
        id="description"
        name="description"
        required
        rows={5}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Tell renters about the place, the building, roommates if any, and what's included."
        className={inputClass}
      />
    </div>
  );
}
