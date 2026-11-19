"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { safeNextPath } from "@/lib/safe-next-path";

const CONFIRM_TYPES = ["email", "signup", "magiclink"] as const;
type ConfirmType = (typeof CONFIRM_TYPES)[number];

// Runs when someone presses "Continue" on the sign-in confirmation page.
export async function confirmSignIn(formData: FormData) {
  const tokenHash = String(formData.get("token_hash") ?? "");
  const rawType = String(formData.get("type") ?? "email");
  const next = safeNextPath(String(formData.get("next") ?? ""));
  const type = CONFIRM_TYPES.find((t) => t === rawType) as ConfirmType | undefined;

  if (tokenHash && type) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) redirect(next);
  }
  redirect("/login?error=auth_callback_failed");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
