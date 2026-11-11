// A small skyline drawn in the brand colors, used on the "not found" and
// "something went wrong" pages. The tall building carries a mark: a question
// mark by default, or whatever `mark` is.
export function SkylineArt({ mark = "?" }: { mark?: string }) {
  const windows = [];
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 3; col++) {
      // Leave a gap in the middle where the mark sits.
      if (row === 2 && col === 1) continue;
      windows.push(
        <rect
          key={`${row}-${col}`}
          x={95 + col * 18}
          y={25 + row * 18}
          width="8"
          height="10"
          rx="1.5"
          className="fill-white/35"
        />,
      );
    }
  }

  return (
    <svg
      viewBox="0 0 240 120"
      className="h-28 w-auto"
      role="img"
      aria-label="A city skyline"
    >
      <rect x="0" y="118" width="240" height="2" rx="1" className="fill-zinc-200 dark:fill-zinc-700" />

      <rect x="18" y="52" width="52" height="68" rx="3" className="fill-zinc-200 dark:fill-zinc-800" />
      <rect x="28" y="64" width="9" height="9" rx="1.5" className="fill-zinc-100 dark:fill-zinc-700" />
      <rect x="45" y="64" width="9" height="9" rx="1.5" className="fill-zinc-100 dark:fill-zinc-700" />
      <rect x="28" y="82" width="9" height="9" rx="1.5" className="fill-zinc-100 dark:fill-zinc-700" />
      <rect x="45" y="82" width="9" height="9" rx="1.5" className="fill-zinc-100 dark:fill-zinc-700" />

      <rect x="86" y="12" width="68" height="108" rx="4" className="fill-accent-600" />
      {windows}
      <text
        x="120"
        y="76"
        textAnchor="middle"
        fontSize="30"
        className="fill-white font-serif"
      >
        {mark}
      </text>

      <rect x="170" y="40" width="52" height="80" rx="3" className="fill-zinc-300 dark:fill-zinc-700" />
      <rect x="180" y="52" width="9" height="9" rx="1.5" className="fill-zinc-100 dark:fill-zinc-600" />
      <rect x="200" y="52" width="9" height="9" rx="1.5" className="fill-zinc-100 dark:fill-zinc-600" />
      <rect x="180" y="72" width="9" height="9" rx="1.5" className="fill-zinc-100 dark:fill-zinc-600" />
      <rect x="200" y="72" width="9" height="9" rx="1.5" className="fill-zinc-100 dark:fill-zinc-600" />
    </svg>
  );
}
