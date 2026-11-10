import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/auth/actions";
import { hasUnreadMessages } from "@/lib/unread-messages";
import { VerifiedBadge } from "./verified-badge";
import { MobileNav } from "./mobile-nav";
import { Avatar } from "./avatar";

export async function SiteHeader() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let emailDomain: string | null = null;
  let avatarUrl: string | null = null;
  let unread = false;
  if (user) {
    const [{ data: profile }, unreadResult] = await Promise.all([
      supabase.from("profiles").select("email_domain, avatar_url").eq("id", user.id).single(),
      hasUnreadMessages(supabase, user.id),
    ]);
    emailDomain = profile?.email_domain ?? null;
    avatarUrl = profile?.avatar_url ?? null;
    unread = unreadResult;
  }

  return (
    <header className="flex items-center justify-between border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
      <Link
        href="/"
        className="font-wordmark text-2xl font-semibold italic text-zinc-900 dark:text-zinc-50"
      >
        Vanity
      </Link>

      {user ? (
        <div className="flex items-center gap-3">
          {emailDomain && (
            <Link href={`/profile/${user.id}`} aria-label="Your profile" className="flex items-center gap-2">
              <Avatar avatarUrl={avatarUrl} fallbackText={emailDomain} size="sm" />
              <VerifiedBadge domain={emailDomain} />
            </Link>
          )}
          <MobileNav hasIndicator={unread}>
            <Link
              href="/discover"
              className="text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
            >
              Discover
            </Link>
            <Link
              href="/listings"
              className="text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
            >
              Browse
            </Link>
            <Link
              href="/listings/mine"
              className="text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
            >
              My listings
            </Link>
            <Link
              href="/saved"
              className="text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
            >
              Saved
            </Link>
            <Link
              href="/messages"
              className="flex items-center gap-1.5 text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
            >
              Messages
              {unread && <span className="h-2 w-2 rounded-full bg-blue-500" aria-label="Unread" />}
            </Link>
            <form action={signOut}>
              <button
                type="submit"
                className="text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
              >
                Sign out
              </button>
            </form>
          </MobileNav>
        </div>
      ) : (
        <Link
          href="/login"
          className="text-sm font-medium text-zinc-900 hover:underline dark:text-zinc-50"
        >
          Sign in
        </Link>
      )}
    </header>
  );
}
