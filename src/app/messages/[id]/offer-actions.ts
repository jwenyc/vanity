"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { contactInfoWarning, findContactInfo } from "@/lib/contact-filter";
import { notifyOfferEvent } from "@/lib/notifications";
import type { Database, OfferProposedBy } from "@/lib/supabase/types";
import type { SupabaseClient } from "@supabase/supabase-js";

function otherRole(role: OfferProposedBy): OfferProposedBy {
  return role === "renter" ? "host" : "renter";
}

export interface OfferFormState {
  status: "idle" | "error";
  message?: string;
}

function parseAmount(formData: FormData): number | { error: string } {
  const raw = String(formData.get("amount") ?? "").trim();
  const amount = Number(raw);
  if (!raw || !Number.isFinite(amount) || amount <= 0) {
    return { error: "Enter a valid monthly rent amount." };
  }
  return Math.round(amount * 100) / 100;
}

async function getThreadRole(
  supabase: SupabaseClient<Database>,
  threadId: string,
  userId: string,
) {
  const { data: thread } = await supabase
    .from("message_threads")
    .select("id, listing_id, renter_id, host_id")
    .eq("id", threadId)
    .single();

  if (!thread) return null;
  if (thread.renter_id === userId) return { thread, role: "renter" as OfferProposedBy };
  if (thread.host_id === userId) return { thread, role: "host" as OfferProposedBy };
  return null;
}

// A renter or host proposes a fresh rent amount on a thread that currently
// has no open offer. Blocked by the DB's partial unique index if one
// somehow already exists (race between two tabs, etc).
export async function makeOffer(
  threadId: string,
  _prevState: OfferFormState,
  formData: FormData,
): Promise<OfferFormState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { status: "error", message: "Your session expired — sign in again." };

  const found = await getThreadRole(supabase, threadId, user.id);
  if (!found) return { status: "error", message: "You're not part of this conversation." };

  const amount = parseAmount(formData);
  if (typeof amount !== "number") return { status: "error", message: amount.error };

  const note = String(formData.get("note") ?? "").trim() || null;
  if (note) {
    const contactInfoKind = findContactInfo(note);
    if (contactInfoKind) return { status: "error", message: contactInfoWarning(contactInfoKind) };
  }

  const { error } = await supabase.from("offers").insert({
    thread_id: threadId,
    listing_id: found.thread.listing_id,
    amount,
    proposed_by: found.role,
    note,
  });

  if (error) {
    if (error.code === "23505") {
      return { status: "error", message: "There's already an open offer on this conversation." };
    }
    return { status: "error", message: error.message };
  }

  void notifyOfferEvent(supabase, threadId, "new_offer", otherRole(found.role), amount);

  revalidatePath(`/messages/${threadId}`);
  return { status: "idle" };
}

// Responds to a pending offer with a new amount from the other side: the old
// row is marked 'countered' and a fresh 'pending' row takes its place. Two
// separate writes rather than one — RLS/the guard trigger independently
// enforce each — so a stale/duplicate counter just fails the first update
// (still 'pending'?) rather than silently overwriting a resolved offer.
export async function counterOffer(
  threadId: string,
  offerId: string,
  _prevState: OfferFormState,
  formData: FormData,
): Promise<OfferFormState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { status: "error", message: "Your session expired — sign in again." };

  const found = await getThreadRole(supabase, threadId, user.id);
  if (!found) return { status: "error", message: "You're not part of this conversation." };

  const amount = parseAmount(formData);
  if (typeof amount !== "number") return { status: "error", message: amount.error };

  const note = String(formData.get("note") ?? "").trim() || null;
  if (note) {
    const contactInfoKind = findContactInfo(note);
    if (contactInfoKind) return { status: "error", message: contactInfoWarning(contactInfoKind) };
  }

  const { data: countered, error: updateError } = await supabase
    .from("offers")
    .update({ status: "countered" })
    .eq("id", offerId)
    .eq("status", "pending")
    .select("id")
    .maybeSingle();

  if (updateError) return { status: "error", message: updateError.message };
  if (!countered) {
    return { status: "error", message: "That offer isn't open anymore — refresh and try again." };
  }

  const { error: insertError } = await supabase.from("offers").insert({
    thread_id: threadId,
    listing_id: found.thread.listing_id,
    amount,
    proposed_by: found.role,
    note,
  });

  if (insertError) return { status: "error", message: insertError.message };

  void notifyOfferEvent(supabase, threadId, "new_offer", otherRole(found.role), amount);

  revalidatePath(`/messages/${threadId}`);
  return { status: "idle" };
}

// Accept/decline a pending offer. Who's actually allowed to do this (only
// the side that *didn't* propose it) is enforced server-side by the
// guard_offer_update trigger regardless of what's sent here; on accept, a
// separate trigger books the listing automatically.
export async function respondToOffer(
  threadId: string,
  offerId: string,
  status: "accepted" | "declined",
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: offer } = await supabase
    .from("offers")
    .select("listing_id, proposed_by, amount")
    .eq("id", offerId)
    .single();

  const { data: updated } = await supabase
    .from("offers")
    .update({ status })
    .eq("id", offerId)
    .eq("status", "pending")
    .select("id")
    .maybeSingle();

  // Only notify if the update actually took effect — guards against
  // notifying on a no-op update that guard_offer_update silently blocked
  // (e.g. someone trying to respond to their own offer).
  if (updated && offer) {
    void notifyOfferEvent(supabase, threadId, status, offer.proposed_by, offer.amount);
  }

  revalidatePath(`/messages/${threadId}`);
  if (offer) {
    revalidatePath(`/listings/${offer.listing_id}`);
    revalidatePath("/listings/mine");
    revalidatePath("/listings");
  }
}
