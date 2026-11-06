// A persistent, low-key reminder rather than a one-time dismissible banner
// — the whole point is that it's still there the moment someone actually
// needs it, not just on their first visit.
export function SafetyNotice() {
  return (
    <div className="flex items-start gap-2.5 rounded-xl bg-amber-50 px-3.5 py-3 text-xs text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
      <svg
        viewBox="0 0 24 24"
        className="mt-0.5 h-4 w-4 flex-none"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 9v4M12 17h.01" />
        <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
      </svg>
      <p>
        Vanity never handles payments. Never send money before seeing the place in person or on a
        video call — be wary of anyone pressuring you, or asking for a wire transfer, gift cards,
        or a deposit up front. Vanity also doesn&apos;t check that hosts are allowed to sublet — ask
        about their lease and building rules before you commit.
      </p>
    </div>
  );
}
