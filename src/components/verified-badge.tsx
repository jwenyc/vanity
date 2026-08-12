// Trust signal shown wherever a user's identity appears (header, profile,
// listing cards). Deliberately visual/compact per the "show, don't tell"
// design principle — no paragraph explaining verification tiers.
export function VerifiedBadge({ domain }: { domain: string }) {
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
