import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/auth/actions";
import { hasUnreadMessages } from "@/lib/unread-messages";
import { SiteHeaderView, type HeaderUser } from "./site-header-view";

export async function SiteHeader() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let headerUser: HeaderUser | null = null;
  let unread = false;
  if (user) {
    const [{ data: profile }, unreadResult] = await Promise.all([
      supabase
        .from("profiles")
        .select("email_domain, avatar_url, display_name")
        .eq("id", user.id)
        .single(),
      hasUnreadMessages(supabase, user.id),
    ]);
    headerUser = {
      id: user.id,
      emailDomain: profile?.email_domain ?? null,
      avatarUrl: profile?.avatar_url ?? null,
      displayName: profile?.display_name ?? null,
    };
    unread = unreadResult;
  }

  return <SiteHeaderView user={headerUser} unread={unread} signOutAction={signOut} />;
}
