export function StarRating({ rating, size = "text-sm" }: { rating: number; size?: string }) {
  return (
    <span className={`${size} leading-none text-amber-400`} aria-label={`${rating} out of 5 stars`}>
      {"★".repeat(Math.round(rating))}
      <span className="text-zinc-300 dark:text-zinc-700">
        {"★".repeat(5 - Math.round(rating))}
      </span>
    </span>
  );
}
