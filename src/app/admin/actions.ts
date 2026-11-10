"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { notifyListingApproved } from "@/lib/notifications";

// Server Actions are callable directly regardless of what the page shows,
// so this re-checks admin status itself rather than trusting the caller
// only got here through the gated /admin page.
export type ApprovalResult = { ok: true } | { ok: false; error: string };

export async function setListingApproved(
  listingId: string,
  approved: boolean,
): Promise<ApprovalResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "You're signed out. Sign in again." };

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) return { ok: false, error: "Only an admin can do this." };

  const { data: before } = await supabase
    .from("listings")
    .select("approved")
    .eq("id", listingId)
    .single();

  // .select() makes the update return the rows it changed. A row-level
  // security block does not raise an error, it just changes zero rows, so
  // an empty result is the only way to notice the update did nothing.
  const { data: updated, error } = await supabase
    .from("listings")
    .update({ approved })
    .eq("id", listingId)
    .select("id");

  if (error || !updated || updated.length === 0) {
    console.error("setListingApproved changed nothing:", error);
    return {
      ok: false,
      error: "Couldn't update this listing. The database blocked the change.",
    };
  }

  // Only email on a genuine not-approved -> approved change, so toggling
  // Unapprove/Approve repeatedly never spams the host.
  if (approved && before && !before.approved) {
    await notifyListingApproved(supabase, listingId);
  }

  revalidatePath("/admin");
  revalidatePath("/listings");
  return { ok: true };
}

export async function setUserSuspended(userId: string, suspended: boolean) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) return;

  await supabase.from("profiles").update({ suspended }).eq("id", userId);

  revalidatePath("/admin");
}

export async function resolveReport(reportId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) return;

  await supabase.from("reports").update({ status: "resolved" }).eq("id", reportId);

  revalidatePath("/admin");
}
