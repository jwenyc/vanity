import { Skeleton } from "@/components/skeleton";
import { ListingCardSkeletonList } from "@/components/listing-card-skeleton";

export default function Loading() {
  return (
    <main className="flex flex-1 flex-col px-6 py-8">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 flex items-center justify-between gap-3">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-9 w-20 rounded-xl" />
        </div>
        <ListingCardSkeletonList count={3} />
      </div>
    </main>
  );
}
