"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export interface ToggleFavoriteResult {
  favorited: boolean;
}

// Called directly from the FavoriteButton client component (not bound to a
// <form>) — toggles based on whether a row already exists, then reports
// back the new state so the button can reconcile its optimistic update.
export async function toggleFavorite(listingId: string): Promise<ToggleFavoriteResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { favorited: false };

  const { data: existing } = await supabase
    .from("favorites")
    .select("id")
    .eq("user_id", user.id)
    .eq("listing_id", listingId)
    .maybeSingle();

  if (existing) {
    await supabase.from("favorites").delete().eq("id", existing.id);
    revalidatePath("/saved");
    return { favorited: false };
  }

  const { error } = await supabase
    .from("favorites")
    .insert({ user_id: user.id, listing_id: listingId });

  if (error && error.code !== "23505") {
    console.error("toggleFavorite insert failed:", error);
  }

  revalidatePath("/saved");
  // A unique-violation here just means another tab/click already favorited
  // it — treat that as success too, since the end state is what we want.
  return { favorited: !error || error.code === "23505" };
}
