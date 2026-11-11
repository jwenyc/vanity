import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { VerifiedBadge } from "@/components/verified-badge";
import { Avatar } from "@/components/avatar";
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
      "*, listing:listings!listing_id(neighborhood, price_monthly), renter:profiles!renter_id(email_domain, display_name, avatar_url), host:profiles!host_id(email_domain, display_name, avatar_url), messages(sender_id, created_at)",
    )
    .order("created_at", { ascending: false })
    .order("created_at", { referencedTable: "messages", ascending: false })
    .limit(1, { referencedTable: "messages" });

  return (
    <main className="flex flex-1 flex-col px-6 py-8">
      <div className="mx-auto w-full max-w-md">
        <h1 className="mb-6 text-2xl font-serif font-medium tracking-tight text-zinc-900 dark:text-zinc-50">
          Messages
        </h1>

        {threads && threads.length > 0 ? (
          <div className="flex flex-col gap-3">
            {threads.map((thread) => {
              const iAmRenter = thread.renter_id === user.id;
              const other = iAmRenter ? thread.host : thread.renter;
              const otherDomain = other.email_domain;
              const otherRole = iAmRenter ? "Host" : "Renter";

              const lastMessage = thread.messages[0];
              const lastRead = iAmRenter ? thread.renter_last_read_at : thread.host_last_read_at;
              const unread =
                !!lastMessage &&
                lastMessage.sender_id !== user.id &&
                (!lastRead || new Date(lastMessage.created_at) > new Date(lastRead));

              return (
                <Link
                  key={thread.id}
                  href={`/messages/${thread.id}`}
                  className="flex items-start gap-3 rounded-2xl border border-zinc-200 p-4 transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700"
                >
                  {unread && (
                    <span
                      className="mt-1.5 h-2 w-2 flex-none rounded-full bg-blue-500"
                      aria-label="Unread"
                    />
                  )}
                  <Avatar avatarUrl={other.avatar_url} fallbackText={other.display_name || otherDomain} size="sm" />
                  <div className="flex flex-1 flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-zinc-900 dark:text-zinc-50 ${unread ? "font-semibold" : "font-medium"}`}
                      >
                        {thread.listing.neighborhood}
                      </span>
                      <span className="text-sm text-zinc-500 dark:text-zinc-400">
                        {formatPrice(thread.listing.price_monthly)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-zinc-500 dark:text-zinc-400">{otherRole}</span>
                      <VerifiedBadge domain={otherDomain} />
                    </div>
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
