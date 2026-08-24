import { Skeleton } from "@/components/skeleton";
import { ListingCardSkeletonList } from "@/components/listing-card-skeleton";

export default function Loading() {
  return (
    <main className="flex flex-1 flex-col items-center px-6 py-10 text-center">
      <div className="w-full max-w-md">
        <Skeleton className="mx-auto h-8 w-64" />
        <Skeleton className="mx-auto mt-3 h-4 w-40" />
        <div className="mt-6 flex justify-center gap-3">
          <Skeleton className="h-10 w-32 rounded-xl" />
          <Skeleton className="h-10 w-32 rounded-xl" />
        </div>
        <div className="mt-8 text-left">
          <ListingCardSkeletonList count={3} />
        </div>
      </div>
    </main>
  );
}
