import { Skeleton } from "@/components/skeleton";
import { ListingCardSkeletonList } from "@/components/listing-card-skeleton";

export default function Loading() {
  return (
    <main className="flex flex-1 flex-col px-6 py-8">
      <div className="mx-auto w-full max-w-md">
        <Skeleton className="mb-6 h-8 w-40" />
        <div className="flex flex-col gap-3 rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800">
          <Skeleton className="h-11 w-full rounded-xl" />
          <Skeleton className="h-11 w-full rounded-xl" />
          <Skeleton className="h-11 w-full rounded-xl" />
        </div>
        <div className="mt-6">
          <ListingCardSkeletonList count={4} />
        </div>
      </div>
    </main>
  );
}
