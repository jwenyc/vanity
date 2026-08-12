import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { VerifiedBadge } from "@/components/verified-badge";
import { formatPrice } from "@/lib/format";

export const metadata: Metadata = {
  title: "Messages — Vanity",
};

export default async function MessagesInboxPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // RLS already limits this to threads you're actually a participant in.
  const { data: threads } = await supabase
    .from("message_threads")
    .select(
      "*, listing:listings!listing_id(neighborhood, price_monthly), renter:profiles!renter_id(email_domain), host:profiles!host_id(email_domain)",
    )
    .order("created_at", { ascending: false });

  return (
    <main className="flex flex-1 flex-col px-6 py-8">
      <div className="mx-auto w-full max-w-md">
        <h1 className="mb-6 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Messages
        </h1>

        {threads && threads.length > 0 ? (
          <div className="flex flex-col gap-3">
            {threads.map((thread) => {
              const iAmRenter = thread.renter_id === user.id;
              const otherDomain = iAmRenter ? thread.host.email_domain : thread.renter.email_domain;
              const otherRole = iAmRenter ? "Host" : "Renter";

              return (
                <Link
                  key={thread.id}
                  href={`/messages/${thread.id}`}
                  className="flex flex-col gap-1.5 rounded-2xl border border-zinc-200 p-4 transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-zinc-900 dark:text-zinc-50">
                      {thread.listing.neighborhood}
                    </span>
                    <span className="text-sm text-zinc-500 dark:text-zinc-400">
                      {formatPrice(thread.listing.price_monthly)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-zinc-400">{otherRole}</span>
                    <VerifiedBadge domain={otherDomain} />
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-zinc-300 px-6 py-12 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
            No conversations yet. Message a host from a listing to start one.
          </div>
        )}
      </div>
    </main>
  );
}
