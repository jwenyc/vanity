"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

// Server Actions are callable directly regardless of what the page shows,
// so this re-checks admin status itself rather than trusting the caller
// only got here through the gated /admin page.
export async function setListingApproved(listingId: string, approved: boolean) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) return;

  await supabase.from("listings").update({ approved }).eq("id", listingId);

  revalidatePath("/admin");
  revalidatePath("/listings");
}
