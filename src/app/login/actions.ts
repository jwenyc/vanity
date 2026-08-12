"use server";

import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";

export interface SendMagicLinkState {
  status: "idle" | "success" | "error";
  message?: string;
}

export async function sendMagicLink(
  _prevState: SendMagicLinkState,
  formData: FormData,
): Promise<SendMagicLinkState> {
  const email = String(formData.get("email") ?? "").trim();

  if (!email || !email.includes("@")) {
    return { status: "error", message: "Enter a valid email address." };
  }

  const supabase = await createClient();
  const origin = (await headers()).get("origin");

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      // Where Supabase redirects the user after they click the emailed link.
      emailRedirectTo: `${origin}/auth/callback`,
    },
  });

  if (error) {
    return { status: "error", message: error.message };
  }

  return { status: "success", message: `Check ${email} for a sign-in link.` };
}
