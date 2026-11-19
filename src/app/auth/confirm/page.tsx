import type { Metadata } from "next";
import { safeNextPath } from "@/lib/safe-next-path";
import { confirmSignIn } from "../actions";

export const metadata: Metadata = {
  title: "Finish signing in — Vanity",
  robots: { index: false },
};

// The page a sign-in email links to. The sign-in only happens when the person
// presses the button, so email scanners that open the link can't use it up.
export default async function ConfirmPage({
  searchParams,
}: {
  searchParams: Promise<{ token_hash?: string; type?: string; next?: string }>;
}) {
  const { token_hash, type, next } = await searchParams;

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-16">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-card dark:bg-zinc-900">
        <h1 className="text-2xl font-serif font-medium tracking-tight text-zinc-900 dark:text-zinc-50">
          You&apos;re almost in
        </h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          Press the button to finish signing in to Vanity.
        </p>
        <form action={confirmSignIn} className="mt-6">
          <input type="hidden" name="token_hash" value={token_hash ?? ""} />
          <input type="hidden" name="type" value={type ?? "email"} />
          <input type="hidden" name="next" value={safeNextPath(next)} />
          <button
            type="submit"
            className="w-full rounded-xl bg-accent-600 px-4 py-3 text-sm font-semibold text-white hover:bg-accent-700"
          >
            Continue to Vanity
          </button>
        </form>
      </div>
    </main>
  );
}
