import { Skeleton } from "@/components/skeleton";
import { ListingCardSkeletonList } from "@/components/listing-card-skeleton";

export default function Loading() {
  return (
    <main className="flex flex-1 flex-col px-6 py-8">
      <div className="mx-auto w-full max-w-md">
        <Skeleton className="mb-6 h-8 w-24" />
        <ListingCardSkeletonList count={3} />
      </div>
    </main>
  );
}
