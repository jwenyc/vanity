import { Skeleton } from "@/components/skeleton";

export default function Loading() {
  return (
    <main className="flex flex-1 flex-col">
      <div className="border-b border-zinc-200 px-6 py-4 dark:border-zinc-800">
        <div className="mx-auto flex w-full max-w-md items-center justify-between gap-3">
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-3.5 w-16" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-8 w-8 rounded-full" />
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-md flex-1 flex-col gap-3 px-6 py-6">
        <Skeleton className="h-10 w-1/2 self-start rounded-2xl" />
        <Skeleton className="h-10 w-2/3 self-end rounded-2xl" />
        <Skeleton className="h-10 w-1/3 self-start rounded-2xl" />
      </div>
    </main>
  );
}
