import { isPersonalEmailDomain } from "@/lib/free-email";

// Trust signal shown wherever a user's identity appears (header, profile,
// listing cards). Deliberately visual/compact per the "show, don't tell"
// design principle — no paragraph explaining verification tiers.
export function VerifiedBadge({ domain }: { domain: string }) {
  // A free address (Gmail, Yahoo, ...) proves the inbox is real, not where the
  // person studies or works, so it gets a quieter badge that says only that.
  if (isPersonalEmailDomain(domain)) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-600 ring-1 ring-inset ring-zinc-500/20 dark:bg-zinc-500/10 dark:text-zinc-400 dark:ring-zinc-500/30">
        <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5" aria-hidden="true">
          <path
            fillRule="evenodd"
            d="M16.7 5.3a1 1 0 010 1.4l-7.5 7.5a1 1 0 01-1.4 0L3.3 9.7a1 1 0 011.4-1.4l3.8 3.8 6.8-6.8a1 1 0 011.4 0z"
            clipRule="evenodd"
          />
        </svg>
        Email verified
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-500/30">
      <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5">
        <path
          fillRule="evenodd"
          d="M10 1.5a.75.75 0 01.75.75v.264a8.25 8.25 0 016.487 6.487h.263a.75.75 0 010 1.5h-.263a8.25 8.25 0 01-6.487 6.487v.263a.75.75 0 01-1.5 0v-.263a8.25 8.25 0 01-6.487-6.487H2.5a.75.75 0 010-1.5h.263A8.25 8.25 0 019.25 2.514V2.25A.75.75 0 0110 1.5zm3.03 5.97a.75.75 0 00-1.06 0L9 10.44 7.53 8.97a.75.75 0 00-1.06 1.06l2 2a.75.75 0 001.06 0l3.5-3.5a.75.75 0 000-1.06z"
          clipRule="evenodd"
        />
      </svg>
      @{domain}
    </span>
  );
}
