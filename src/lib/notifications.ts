import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/types";
import { sendNotificationEmail } from "@/lib/email";

const priceFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

// Called after a message insert succeeds. Only actually sends an email the
// *first* time the recipient goes from "caught up" to "has something new"
// in this thread — a fast back-and-forth shouldn't fire one email per
// message, since the recipient already has a pending notification to
// check once the first one goes out.
export async function notifyNewMessage(
  supabase: SupabaseClient<Database>,
  threadId: string,
  senderId: string,
) {
  const { data: thread } = await supabase
    .from("message_threads")
    .select(
      "renter_id, host_id, renter_last_read_at, host_last_read_at, listing:listings!listing_id(neighborhood), renter:profiles!renter_id(email, display_name), host:profiles!host_id(email, display_name)",
    )
    .eq("id", threadId)
    .single();

  if (!thread) return;

  const senderIsRenter = senderId === thread.renter_id;
  const sender = senderIsRenter ? thread.renter : thread.host;
  const recipient = senderIsRenter ? thread.host : thread.renter;
  const recipientLastReadAt = senderIsRenter ? thread.host_last_read_at : thread.renter_last_read_at;
  if (!recipient?.email) return;

  const { count } = await supabase
    .from("messages")
    .select("id", { count: "exact", head: true })
    .eq("thread_id", threadId)
    .eq("sender_id", senderId)
    .gt("created_at", recipientLastReadAt ?? "1970-01-01");

  // The message that was just inserted is itself included in this count,
  // so more than 1 means there was already an unread one before it.
  if ((count ?? 0) > 1) return;

  const neighborhood = thread.listing?.neighborhood ?? "your listing";
  const senderName = sender?.display_name || "Someone";

  await sendNotificationEmail({
    to: recipient.email,
    subject: `New message about ${neighborhood}`,
    heading: "You have a new message",
    body: `${senderName} sent you a message on Vanity about the ${neighborhood} listing.`,
    ctaLabel: "View conversation",
    ctaPath: `/messages/${threadId}`,
  });
}

export async function notifyOfferEvent(
  supabase: SupabaseClient<Database>,
  threadId: string,
  event: "new_offer" | "accepted" | "declined",
  recipientRole: "renter" | "host",
  amount: number,
) {
  const { data: thread } = await supabase
    .from("message_threads")
    .select(
      "listing:listings!listing_id(neighborhood), renter:profiles!renter_id(email), host:profiles!host_id(email)",
    )
    .eq("id", threadId)
    .single();

  if (!thread) return;

  const recipient = recipientRole === "renter" ? thread.renter : thread.host;
  if (!recipient?.email) return;

  const neighborhood = thread.listing?.neighborhood ?? "your listing";
  const amountStr = priceFormatter.format(amount);

  const copy = {
    new_offer: {
      subject: `New offer on ${neighborhood}`,
      heading: "You have a new rent offer",
      body: `Someone offered ${amountStr}/mo on the ${neighborhood} listing.`,
    },
    accepted: {
      subject: `Your offer on ${neighborhood} was accepted`,
      heading: "Offer accepted",
      body: `Your offer of ${amountStr}/mo on the ${neighborhood} listing was accepted.`,
    },
    declined: {
      subject: `Your offer on ${neighborhood} was declined`,
      heading: "Offer declined",
      body: `Your offer of ${amountStr}/mo on the ${neighborhood} listing was declined.`,
    },
  }[event];

  await sendNotificationEmail({
    to: recipient.email,
    subject: copy.subject,
    heading: copy.heading,
    body: copy.body,
    ctaLabel: "View offer",
    ctaPath: `/messages/${threadId}`,
  });
}

// Where "a new listing needs review" alerts go. Overridable via env so it
// can move off a personal inbox later without a code change.
const ADMIN_NOTIFY_EMAIL = process.env.ADMIN_NOTIFY_EMAIL ?? "jerrywen2003@gmail.com";

// Called after a host posts a listing: tells the admin there is something
// waiting in /admin, since hosts can't share or get seen until it is approved.
export async function notifyNewListingForReview(
  supabase: SupabaseClient<Database>,
  listingId: string,
) {
  const { data: listing } = await supabase
    .from("listings")
    .select("neighborhood, price_monthly")
    .eq("id", listingId)
    .single();

  if (!listing) return;

  await sendNotificationEmail({
    to: ADMIN_NOTIFY_EMAIL,
    subject: `New listing to review: ${listing.neighborhood}`,
    heading: "A new listing is waiting for review",
    body: `A ${listing.neighborhood} listing at ${priceFormatter.format(listing.price_monthly)}/mo was just posted.`,
    ctaLabel: "Review listings",
    ctaPath: "/admin",
  });
}

// Called when an admin approves a listing: tells the host it is live, and
// that its link now works for friends.
export async function notifyListingApproved(
  supabase: SupabaseClient<Database>,
  listingId: string,
) {
  const { data: listing } = await supabase
    .from("listings")
    .select("neighborhood, host:profiles!host_id(email)")
    .eq("id", listingId)
    .single();

  if (!listing?.host?.email) return;

  await sendNotificationEmail({
    to: listing.host.email,
    subject: `Your ${listing.neighborhood} listing is live`,
    heading: "Your listing was approved",
    body: `Your ${listing.neighborhood} listing is now live on Vanity. Its link works for anyone you share it with, so go ahead and send it to friends.`,
    ctaLabel: "View your listing",
    ctaPath: `/listings/${listingId}`,
  });
}
