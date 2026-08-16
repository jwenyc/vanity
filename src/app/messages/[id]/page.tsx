import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { VerifiedBadge } from "@/components/verified-badge";
import { formatPrice } from "@/lib/format";
import { MessageComposer } from "./message-composer";
import { MessageList } from "./message-list";

export const metadata: Metadata = {
  title: "Conversation — Vanity",
};

export default async function MessageThreadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // RLS limits this to threads you're actually a participant in.
  const { data: thread } = await supabase
    .from("message_threads")
    .select(
      "*, listing:listings!listing_id(id, neighborhood, price_monthly), renter:profiles!renter_id(email_domain), host:profiles!host_id(email_domain)",
    )
    .eq("id", id)
    .single();

  if (!thread) {
    notFound();
  }

  const { data: messages } = await supabase
    .from("messages")
    .select("*")
    .eq("thread_id", id)
    .order("created_at", { ascending: true });

  const iAmRenter = thread.renter_id === user.id;

  // Mark as read for whichever side of the conversation I'm on. Fire and
  // forget — this shouldn't block rendering, and RLS + the guard trigger
  // only let this touch my own *_last_read_at column anyway.
  void supabase
    .from("message_threads")
    .update(iAmRenter ? { renter_last_read_at: new Date().toISOString() } : { host_last_read_at: new Date().toISOString() })
    .eq("id", id)
    .then();

  const otherDomain = iAmRenter ? thread.host.email_domain : thread.renter.email_domain;
  const otherRole = iAmRenter ? "Host" : "Renter";

  return (
    <main className="flex flex-1 flex-col">
      <div className="border-b border-zinc-200 px-6 py-4 dark:border-zinc-800">
        <div className="mx-auto flex w-full max-w-md items-center justify-between gap-3">
          <div>
            <Link
              href={`/listings/${thread.listing.id}`}
              className="font-medium text-zinc-900 hover:underline dark:text-zinc-50"
            >
              {thread.listing.neighborhood}
            </Link>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              {formatPrice(thread.listing.price_monthly)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-400">{otherRole}</span>
            <VerifiedBadge domain={otherDomain} />
          </div>
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-md flex-1 flex-col gap-3 overflow-y-auto px-6 py-6">
        <MessageList threadId={thread.id} currentUserId={user.id} initialMessages={messages ?? []} />
      </div>

      <div className="mx-auto w-full max-w-md">
        <MessageComposer threadId={thread.id} />
      </div>
    </main>
  );
}
