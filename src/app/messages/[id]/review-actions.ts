"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export interface SubmitReviewState {
  status: "idle" | "error" | "success";
  message?: string;
}

export async function submitReview(
  threadId: string,
  _prevState: SubmitReviewState,
  formData: FormData,
): Promise<SubmitReviewState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { status: "error", message: "Your session expired — sign in again." };
  }

  const { data: thread } = await supabase
    .from("message_threads")
    .select("renter_id, host_id, listing:listings!listing_id(end_date)")
    .eq("id", threadId)
    .single();

  if (!thread) {
    return { status: "error", message: "Conversation not found." };
  }

  const isRenter = thread.renter_id === user.id;
  const isHost = thread.host_id === user.id;
  if (!isRenter && !isHost) {
    return { status: "error", message: "You're not part of this conversation." };
  }

  if (new Date(thread.listing.end_date) > new Date()) {
    return { status: "error", message: "You can review this once the sublet period has ended." };
  }

  const rating = Number(formData.get("rating"));
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { status: "error", message: "Pick a rating from 1 to 5 stars." };
  }

  const body = String(formData.get("body") ?? "").trim();
  const reviewee_id = isRenter ? thread.host_id : thread.renter_id;

  const { error } = await supabase.from("reviews").insert({
    thread_id: threadId,
    reviewer_id: user.id,
    reviewee_id,
    rating,
    body,
  });

  if (error) {
    if (error.code === "23505") {
      return { status: "error", message: "You already reviewed this." };
    }
    return { status: "error", message: error.message };
  }

  revalidatePath(`/messages/${threadId}`);
  return { status: "success", message: "Review submitted." };
}
