import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { VerifiedBadge } from "@/components/verified-badge";
import { Avatar } from "@/components/avatar";
import { formatPrice } from "@/lib/format";
import { MessageComposer } from "./message-composer";
import { MessageList } from "./message-list";
import { OfferPanel } from "./offer-panel";
import { ReviewForm } from "./review-form";
import { StarRating } from "@/components/star-rating";
import { SafetyNotice } from "@/components/safety-notice";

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
      "*, listing:listings!listing_id(id, neighborhood, price_monthly, end_date, status), renter:profiles!renter_id(email_domain, display_name, avatar_url), host:profiles!host_id(email_domain, display_name, avatar_url)",
    )
    .eq("id", id)
    .single();

  if (!thread) {
    notFound();
  }

  const [{ data: messages }, { data: reviews }, { data: offers }] = await Promise.all([
    supabase.from("messages").select("*").eq("thread_id", id).order("created_at", { ascending: true }),
    // RLS already applies the double-blind rule: I always see my own, and
    // either review only once both exist.
    supabase.from("reviews").select("*").eq("thread_id", id),
    supabase.from("offers").select("*").eq("thread_id", id).order("created_at", { ascending: true }),
  ]);

  const iAmRenter = thread.renter_id === user.id;

  // Mark as read for whichever side of the conversation I'm on. Fire and
  // forget — this shouldn't block rendering, and RLS + the guard trigger
  // only let this touch my own *_last_read_at column anyway.
  void supabase
    .from("message_threads")
    .update(iAmRenter ? { renter_last_read_at: new Date().toISOString() } : { host_last_read_at: new Date().toISOString() })
    .eq("id", id)
    .then();

  const other = iAmRenter ? thread.host : thread.renter;
  const otherDomain = other.email_domain;
  const otherRole = iAmRenter ? "Host" : "Renter";

  const subletEnded = new Date(thread.listing.end_date) <= new Date();
  const myReview = reviews?.find((r) => r.reviewer_id === user.id);
  const otherReview = reviews?.find((r) => r.reviewer_id !== user.id);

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
          <Link href={`/profile/${iAmRenter ? thread.host_id : thread.renter_id}`} className="flex items-center gap-2">
            <span className="text-xs text-zinc-500 dark:text-zinc-400">{otherRole}</span>
            <Avatar avatarUrl={other.avatar_url} fallbackText={other.display_name || otherDomain} size="sm" />
            <VerifiedBadge domain={otherDomain} />
          </Link>
        </div>
      </div>

      <OfferPanel
        threadId={thread.id}
        currentUserRole={iAmRenter ? "renter" : "host"}
        listingActive={thread.listing.status === "active"}
        initialOffers={offers ?? []}
      />

      <div className="mx-auto flex w-full max-w-md flex-1 flex-col gap-3 overflow-y-auto px-6 py-6">
        <SafetyNotice />
        <MessageList threadId={thread.id} currentUserId={user.id} initialMessages={messages ?? []} />
      </div>

      {subletEnded && (
        <div className="mx-auto w-full max-w-md px-6 pb-6">
          {myReview ? (
            <div className="flex flex-col gap-3">
              <div className="rounded-2xl bg-white p-4 shadow-card dark:bg-zinc-900">
                <p className="mb-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">Your review</p>
                <StarRating rating={myReview.rating} />
                {myReview.body && (
                  <p className="mt-1.5 text-sm text-zinc-700 dark:text-zinc-300">{myReview.body}</p>
                )}
              </div>
              {otherReview ? (
                <div className="rounded-2xl bg-white p-4 shadow-card dark:bg-zinc-900">
                  <p className="mb-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    {otherRole}&apos;s review
                  </p>
                  <StarRating rating={otherReview.rating} />
                  {otherReview.body && (
                    <p className="mt-1.5 text-sm text-zinc-700 dark:text-zinc-300">
                      {otherReview.body}
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-center text-xs text-zinc-500 dark:text-zinc-400">
                  Waiting for the {otherRole.toLowerCase()} to leave a review too — both show up
                  once each of you has submitted one.
                </p>
              )}
            </div>
          ) : (
            <ReviewForm threadId={thread.id} otherRole={otherRole} />
          )}
        </div>
      )}

      <div className="mx-auto w-full max-w-md">
        <MessageComposer threadId={thread.id} />
      </div>
    </main>
  );
}
