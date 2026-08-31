import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { safeNextPath } from "@/lib/safe-next-path";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Sign in — Vanity",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next: nextParam } = await searchParams;
  const next = safeNextPath(nextParam);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect(next);
  }

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-16">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-serif font-medium tracking-tight text-zinc-900 dark:text-zinc-50">
            Sign in to Vanity
          </h1>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
            Sublets for interns and new grads in NYC.
          </p>
        </div>
        <LoginForm next={next} />
      </div>
    </main>
  );
}
