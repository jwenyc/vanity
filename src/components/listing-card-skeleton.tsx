import { Skeleton } from "./skeleton";

// Mirrors ListingCard's photo-forward layout so loading states don't cause
// a layout shift when the real content pops in.
export function ListingCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-card dark:bg-zinc-900">
      <Skeleton className="h-40 w-full rounded-none" />
      <div className="flex flex-col gap-2.5 p-4">
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-3.5 w-3/4" />
        <Skeleton className="h-5 w-1/3" />
      </div>
    </div>
  );
}

export function ListingCardSkeletonList({ count = 3 }: { count?: number }) {
  return (
    <div className="flex flex-col gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <ListingCardSkeleton key={i} />
      ))}
    </div>
  );
}
