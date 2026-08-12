import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { VerifiedBadge } from "@/components/verified-badge";

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <h1 className="max-w-sm text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Find your summer sublet in NYC
        </h1>
        <p className="mt-3 max-w-xs text-base text-zinc-500 dark:text-zinc-400">
          Built for interns and new grads. Sign in with your school or work
          email to get started.
        </p>
        <Link
          href="/login"
          className="mt-8 w-full max-w-xs rounded-xl bg-zinc-900 px-4 py-3 text-base font-semibold text-white transition-colors hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Sign in to browse
        </Link>
      </main>
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("email_domain")
    .eq("id", user.id)
    .single();

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
      <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
        You&apos;re in.
      </h1>
      {profile?.email_domain && (
        <div className="mt-3">
          <VerifiedBadge domain={profile.email_domain} />
        </div>
      )}
      <Link
        href="/listings"
        className="mt-8 w-full max-w-xs rounded-xl bg-zinc-900 px-4 py-3 text-base font-semibold text-white transition-colors hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
      >
        Browse sublets
      </Link>
      <div className="mt-4 flex gap-4 text-sm font-medium text-zinc-500 dark:text-zinc-400">
        <Link href="/listings/new" className="hover:text-zinc-900 dark:hover:text-zinc-50">
          Post a sublet
        </Link>
        <Link href="/listings/mine" className="hover:text-zinc-900 dark:hover:text-zinc-50">
          My listings
        </Link>
      </div>
      <p className="mt-8 max-w-sm text-xs text-zinc-400">
        Messaging hosts directly in the app is next.
      </p>
    </main>
  );
}
