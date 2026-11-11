import Link from "next/link";
import { AccountMenu } from "./account-menu";
import { Avatar } from "./avatar";
import { MobileNav } from "./mobile-nav";
import { VerifiedBadge } from "./verified-badge";

export interface HeaderUser {
  id: string;
  emailDomain: string | null;
  avatarUrl: string | null;
  displayName: string | null;
}

// Pure layout: takes already-fetched data and lays out the header. Kept apart
// from SiteHeader (which does the fetching) so the signed-in header can be
// previewed and tested without a real login.
export function SiteHeaderView({
  user,
  unread,
  signOutAction,
}: {
  user: HeaderUser | null;
  unread: boolean;
  signOutAction: () => Promise<void>;
}) {
  return (
    <header className="flex items-center justify-between border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
      <Link
        href="/"
        className="font-wordmark text-2xl font-semibold italic text-zinc-900 dark:text-zinc-50"
      >
        Vanity
      </Link>

      {user ? (
        <div className="flex items-center gap-3 sm:gap-6">
          {/* Phones: avatar + badge beside the hamburger. */}
          {user.emailDomain && (
            <Link
              href={`/profile/${user.id}`}
              aria-label="Your profile"
              className="flex items-center gap-2 sm:hidden"
            >
              <Avatar
                avatarUrl={user.avatarUrl}
                fallbackText={user.emailDomain}
                size="sm"
              />
              <VerifiedBadge domain={user.emailDomain} />
            </Link>
          )}

          <MobileNav
            hasIndicator={unread}
            signOutAction={signOutAction}
            links={[
              { href: "/discover", label: "Discover", icon: "discover" },
              { href: "/listings", label: "Browse", icon: "browse" },
              { href: "/listings/mine", label: "My listings", icon: "listings" },
              { href: "/saved", label: "Saved", icon: "saved" },
              { href: "/messages", label: "Messages", icon: "messages", badge: unread },
            ]}
          />

          {/* Wider screens: the profile picture opens the account card. */}
          <div className="hidden sm:block">
            <AccountMenu
              userId={user.id}
              avatarUrl={user.avatarUrl}
              displayName={user.displayName}
              emailDomain={user.emailDomain}
              signOutAction={signOutAction}
            />
          </div>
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
