import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Convenience shortcut so "Profile" nav links (and typing /profile
// directly) don't need to know your own id.
export default async function MyProfileRedirect() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  redirect(`/profile/${user.id}`);
}
