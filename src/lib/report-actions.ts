"use server";

import { createClient } from "@/lib/supabase/server";
import type { ReportReason } from "@/lib/supabase/types";

export interface ReportFormState {
  status: "idle" | "error" | "success";
  message?: string;
}

const REASONS: ReportReason[] = [
  "scam_or_fraud",
  "inappropriate_content",
  "harassment",
  "fake_listing",
  "other",
];

async function submitReport(
  target: { listingId?: string; reportedUserId?: string },
  formData: FormData,
): Promise<ReportFormState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { status: "error", message: "Your session expired — sign in again." };

  const reason = String(formData.get("reason") ?? "") as ReportReason;
  if (!REASONS.includes(reason)) {
    return { status: "error", message: "Pick a reason." };
  }

  const details = String(formData.get("details") ?? "").trim() || null;

  const { error } = await supabase.from("reports").insert({
    reporter_id: user.id,
    listing_id: target.listingId ?? null,
    reported_user_id: target.reportedUserId ?? null,
    reason,
    details,
  });

  if (error) return { status: "error", message: error.message };

  return { status: "success", message: "Thanks — our team will take a look." };
}

// Bound with a listing/user id from the client component, so the caller
// never gets to say which table row it targets from the browser — that's
// fixed at bind time on the page that rendered the button.
export async function reportListing(
  listingId: string,
  _prevState: ReportFormState,
  formData: FormData,
): Promise<ReportFormState> {
  return submitReport({ listingId }, formData);
}

export async function reportUser(
  reportedUserId: string,
  _prevState: ReportFormState,
  formData: FormData,
): Promise<ReportFormState> {
  return submitReport({ reportedUserId }, formData);
}
