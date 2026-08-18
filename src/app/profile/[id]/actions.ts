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
  const removeAvatar = formData.get("removeAvatar") === "on";
  const avatarFile = formData.get("avatar");

  let avatarUrl: string | null | undefined; // undefined = leave unchanged

  if (avatarFile instanceof File && avatarFile.size > 0) {
    // A fixed filename per user (not a random one, unlike listing photos)
    // so re-uploading replaces the old photo instead of piling up files.
    const ext = avatarFile.name.split(".").pop() || "jpg";
    const path = `${user.id}/avatar.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(path, avatarFile, { contentType: avatarFile.type, upsert: true });

    if (uploadError) {
      return { status: "error", message: `Photo upload failed: ${uploadError.message}` };
    }

    const { data } = supabase.storage.from("avatars").getPublicUrl(path);
    // Cache-bust so the new photo shows immediately even at the same URL.
    avatarUrl = `${data.publicUrl}?v=${Date.now()}`;
  } else if (removeAvatar) {
    avatarUrl = null;
  }

  // RLS (profiles_update_own) already restricts this to your own row —
  // .eq() here is just being explicit about intent.
  const { error } = await supabase
    .from("profiles")
    .update({
      display_name: displayName || null,
      school_or_company: schoolOrCompany || null,
      ...(avatarUrl !== undefined ? { avatar_url: avatarUrl } : {}),
    })
    .eq("id", user.id);

  if (error) {
    return { status: "error", message: error.message };
  }

  revalidatePath(`/profile/${user.id}`);
  return { status: "success", message: "Saved." };
}
