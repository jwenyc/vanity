import { Skeleton } from "@/components/skeleton";

export default function Loading() {
  return (
    <main className="flex flex-1 flex-col gap-10 px-6 py-8">
      <div className="mx-auto w-full max-w-4xl">
        <Skeleton className="mb-1 h-8 w-24" />
        <Skeleton className="mb-8 h-4 w-64" />

        {[0, 1].map((section) => (
          <div key={section} className="mb-10">
            <Skeleton className="mb-3 h-6 w-32" />
            <div className="overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="flex items-center gap-4 border-b border-zinc-100 px-3 py-3 last:border-b-0 dark:border-zinc-900"
                >
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-4 w-16" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
