"use server";

import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { safeNextPath } from "@/lib/safe-next-path";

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
  const next = safeNextPath(String(formData.get("next") ?? ""));

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      // Where Supabase redirects the user after they click the emailed
      // link — carrying `next` through so e.g. a shared company landing
      // page link lands you back there after signing in, not the homepage.
      emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  });

  if (error) {
    return { status: "error", message: error.message };
  }

  return { status: "success", message: `Check ${email} for a sign-in link.` };
}
