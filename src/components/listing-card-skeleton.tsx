import { Skeleton } from "./skeleton";

// Mirrors ListingCard's layout so loading states don't cause a layout
// shift when the real content pops in.
export function ListingCardSkeleton() {
  return (
    <div className="flex gap-4 rounded-2xl border border-zinc-200 p-3 dark:border-zinc-800">
      <Skeleton className="h-20 w-20 flex-none rounded-xl" />
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-2">
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-3.5 w-1/2" />
        <Skeleton className="h-3.5 w-1/3" />
      </div>
    </div>
  );
}

export function ListingCardSkeletonList({ count = 3 }: { count?: number }) {
  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: count }).map((_, i) => (
        <ListingCardSkeleton key={i} />
      ))}
    </div>
  );
}
