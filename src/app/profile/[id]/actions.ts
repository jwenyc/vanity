"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export interface UpdateProfileState {
  status: "idle" | "error" | "success";
  message?: string;
}

export async function updateProfile(
  _prevState: UpdateProfileState,
  formData: FormData,
): Promise<UpdateProfileState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { status: "error", message: "Your session expired — sign in again." };
  }

  const displayName = String(formData.get("display_name") ?? "").trim();
  const schoolOrCompany = String(formData.get("school_or_company") ?? "").trim();

  // RLS (profiles_update_own) already restricts this to your own row —
  // .eq() here is just being explicit about intent.
  const { error } = await supabase
    .from("profiles")
    .update({
      display_name: displayName || null,
      school_or_company: schoolOrCompany || null,
    })
    .eq("id", user.id);

  if (error) {
    return { status: "error", message: error.message };
  }

  revalidatePath(`/profile/${user.id}`);
  return { status: "success", message: "Saved." };
}
