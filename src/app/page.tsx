import Image from "next/image";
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
      <main className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-6 py-16 text-center">
        <Image
          src="https://images.unsplash.com/photo-1767749505538-23e71d1af2c5?q=80&w=1600&auto=format&fit=crop"
          alt="New York City skyline at sunset with the Empire State Building"
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/10" />

        <div className="relative z-10 flex flex-col items-center">
          <h1 className="max-w-sm text-3xl font-semibold tracking-tight text-white">
            Find your summer sublet in NYC
          </h1>
          <p className="mt-3 max-w-xs text-base text-zinc-200">
            Built for interns and new grads. Sign in with your school or work
            email to get started.
          </p>
          <Link
            href="/login"
            className="mt-8 w-full max-w-xs rounded-xl bg-white px-4 py-3 text-base font-semibold text-zinc-900 transition-colors hover:bg-zinc-200"
          >
            Sign in to browse
          </Link>
        </div>

        <a
          href="https://unsplash.com/photos/new-york-city-skyline-at-sunset-with-empire-state-building-Zmod14qJWws"
          target="_blank"
          rel="noopener noreferrer"
          className="absolute bottom-2 right-3 z-10 text-[11px] text-white/60 hover:text-white/90"
        >
          Photo by Yilei (Jerry) Bao / Unsplash
        </a>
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
