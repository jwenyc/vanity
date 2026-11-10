"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type DiscoverDecision = "pass" | "save";

// All of these are called directly from the Discover deck (a client
// component), one per swipe/tap. They're idempotent on purpose: a double
// tap or a retried request must never error out or flip state, because the
// deck has already moved on to the next card optimistically.

export async function decideListing(
  listingId: string,
  decision: DiscoverDecision,
): Promise<{ ok: boolean }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false };

  const table = decision === "save" ? "favorites" : "listing_passes";
  const { error } = await supabase
    .from(table)
    .insert({ user_id: user.id, listing_id: listingId });

  // 23505 = unique violation: it was already saved/passed, which is the
  // state we wanted anyway.
  if (error && error.code !== "23505") {
    console.error(`decideListing(${decision}) failed:`, error);
    return { ok: false };
  }

  if (decision === "save") revalidatePath("/saved");
  return { ok: true };
}

export async function undoDecision(
  listingId: string,
  decision: DiscoverDecision,
): Promise<{ ok: boolean }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false };

  const table = decision === "save" ? "favorites" : "listing_passes";
  const { error } = await supabase
    .from(table)
    .delete()
    .eq("user_id", user.id)
    .eq("listing_id", listingId);

  if (error) {
    console.error(`undoDecision(${decision}) failed:`, error);
    return { ok: false };
  }

  if (decision === "save") revalidatePath("/saved");
  return { ok: true };
}

// "Start over": forget every listing this person has passed on. Saved
// listings are untouched.
export async function resetPasses(): Promise<{ ok: boolean }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false };

  const { error } = await supabase.from("listing_passes").delete().eq("user_id", user.id);
  if (error) {
    console.error("resetPasses failed:", error);
    return { ok: false };
  }

  revalidatePath("/discover");
  return { ok: true };
}
