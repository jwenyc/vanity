"use client";

import { useRef, useState } from "react";

// "Know other interns at X?" card: shows the company page link in a field with
// a Copy link button that turns into "Copied" for a moment.
export function CopyLinkCard({
  heading,
  displayUrl,
  url,
}: {
  heading: string;
  /** What is shown in the field, without https://. */
  displayUrl: string;
  /** What actually gets copied. */
  url: string;
}) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const field = useRef<HTMLInputElement>(null);

  async function copy() {
    if (timer.current) clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(url);
      setFailed(false);
      setCopied(true);
    } catch {
      // Clipboard access can be blocked. Select the link so it can be copied by hand.
      setCopied(false);
      setFailed(true);
      field.current?.select();
    }
    timer.current = setTimeout(() => {
      setCopied(false);
      setFailed(false);
    }, 2500);
  }

  return (
    <div className="mx-auto mt-10 w-full max-w-md rounded-2xl bg-white p-4 shadow-card dark:bg-zinc-900">
      <div className="mb-3 flex items-center gap-2">
        <svg
          viewBox="0 0 24 24"
          className="h-[18px] w-[18px] flex-none text-zinc-500 dark:text-zinc-400"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M16 20v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1" />
          <circle cx="9.5" cy="8" r="3.5" />
          <path d="M21 20v-1a4 4 0 0 0-3-3.87M15 4.13a3.5 3.5 0 0 1 0 6.74" />
        </svg>
        <span className="text-sm font-medium text-zinc-900 dark:text-zinc-50">{heading}</span>
      </div>

      <div className="flex items-center gap-2 rounded-xl bg-zinc-100 py-1.5 pl-3 pr-1.5 dark:bg-zinc-800">
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4 flex-none text-zinc-500 dark:text-zinc-400"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5" />
          <path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5" />
        </svg>
        <input
          ref={field}
          readOnly
          value={displayUrl}
          aria-label="Link to share"
          onFocus={(e) => e.currentTarget.select()}
          className="min-w-0 flex-1 truncate bg-transparent text-sm text-zinc-700 outline-none dark:text-zinc-200"
        />
        <button
          type="button"
          onClick={copy}
          className="flex flex-none items-center gap-1.5 rounded-lg bg-accent-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-accent-700"
        >
          {copied && (
            <svg
              viewBox="0 0 24 24"
              className="h-3.5 w-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          )}
          {copied ? "Copied" : "Copy link"}
        </button>
      </div>

      {/* Screen readers hear the confirmation; sighted people see the button change. */}
      <p aria-live="polite" className="sr-only">
        {copied && "Link copied"}
      </p>
      {failed && (
        <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
          Couldn&apos;t copy automatically. The link is selected, so you can copy it yourself.
        </p>
      )}
    </div>
  );
}
