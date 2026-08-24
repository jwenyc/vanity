import { Skeleton } from "@/components/skeleton";

export default function Loading() {
  return (
    <main className="flex flex-1 flex-col px-6 py-8">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-4 grid grid-cols-2 gap-2">
          <Skeleton className="aspect-square w-full rounded-xl" />
          <Skeleton className="aspect-square w-full rounded-xl" />
        </div>

        <div className="flex items-start justify-between gap-3">
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>
        <Skeleton className="mt-3 h-5 w-24" />
        <Skeleton className="mt-2 h-4 w-48" />
        <Skeleton className="mt-4 h-6 w-32 rounded-full" />

        <div className="mt-6 flex flex-col gap-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </div>
    </main>
  );
}
