import { Skeleton } from "@/components/skeleton";

export default function Loading() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-16">
      <Skeleton className="h-8 w-56" />
      <Skeleton className="mt-4 h-6 w-28 rounded-full" />
      <Skeleton className="mt-8 h-12 w-full max-w-xs rounded-xl" />
    </main>
  );
}
