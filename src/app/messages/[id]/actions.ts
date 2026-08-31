"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { contactInfoWarning, findContactInfo } from "@/lib/contact-filter";
import { notifyNewMessage } from "@/lib/notifications";

export interface SendMessageState {
  status: "idle" | "error";
  message?: string;
}

export async function sendMessage(
  threadId: string,
  _prevState: SendMessageState,
  formData: FormData,
): Promise<SendMessageState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { status: "error", message: "Your session expired — sign in again." };
  }

  const body = String(formData.get("body") ?? "").trim();
  if (!body) {
    return { status: "error", message: "Type a message first." };
  }

  const contactInfoKind = findContactInfo(body);
  if (contactInfoKind) {
    return { status: "error", message: contactInfoWarning(contactInfoKind) };
  }

  const { error } = await supabase
    .from("messages")
    .insert({ thread_id: threadId, sender_id: user.id, body });

  if (error) {
    return { status: "error", message: error.message };
  }

  // Fire and forget — the message already sent successfully; a slow or
  // failed notification email shouldn't hold up the response.
  void notifyNewMessage(supabase, threadId, user.id);

  revalidatePath(`/messages/${threadId}`);
  return { status: "idle" };
}
