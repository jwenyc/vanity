import { Skeleton } from "@/components/skeleton";

export default function Loading() {
  return (
    <main className="flex flex-1 flex-col px-6 py-8">
      <div className="mx-auto w-full max-w-md">
        <Skeleton className="mb-6 h-8 w-32" />
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="flex items-start gap-3 rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800"
            >
              <Skeleton className="h-8 w-8 flex-none rounded-full" />
              <div className="flex flex-1 flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-14" />
                </div>
                <Skeleton className="h-3.5 w-32" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
