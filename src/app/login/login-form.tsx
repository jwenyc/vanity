"use client";

import Link from "next/link";
import { useActionState } from "react";
import { sendMagicLink, type SendMagicLinkState } from "./actions";

const initialState: SendMagicLinkState = { status: "idle" };

export function LoginForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState(sendMagicLink, initialState);

  if (state.status === "success") {
    return (
      <div className="rounded-2xl bg-white p-6 text-center shadow-card dark:bg-zinc-900">
        <p className="text-base font-medium text-zinc-900 dark:text-zinc-50">
          {state.message}
        </p>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          The link expires shortly, so open it soon.
        </p>
        <p className="mt-3 rounded-xl bg-stone-100 px-3 py-2 text-sm text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
          Can&apos;t find it? Check your spam or junk folder, and mark it
          &ldquo;Not spam&rdquo; so future emails reach your inbox.
        </p>
      </div>
    );
  }

  return (
    <form
      action={formAction}
      className="flex flex-col gap-4 rounded-2xl bg-white p-6 shadow-card dark:bg-zinc-900"
    >
      <input type="hidden" name="next" value={next} />
      <div className="flex flex-col gap-2">
        <label htmlFor="email" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          School or work email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@company.com"
          className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-base text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-100"
        />
      </div>

      {state.status === "error" && (
        <p className="text-sm text-red-600 dark:text-red-400">{state.message}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-accent-600 px-4 py-3 text-base font-semibold text-white transition-colors hover:bg-accent-700 disabled:opacity-60"
      >
        {pending ? "Sending link…" : "Send me a sign-in link"}
      </button>

      <p className="text-center text-xs text-zinc-500 dark:text-zinc-400">
        No password. We&apos;ll email you a one-time link, and the domain on
        your email (e.g. &quot;company.com&quot;) becomes your verified badge.
      </p>
      <p className="text-center text-xs text-zinc-500 dark:text-zinc-400">
        By continuing, you agree to our{" "}
        <Link href="/terms" className="underline hover:text-zinc-600 dark:hover:text-zinc-300">
          Terms
        </Link>{" "}
        and{" "}
        <Link href="/privacy" className="underline hover:text-zinc-600 dark:hover:text-zinc-300">
          Privacy Policy
        </Link>
        .
      </p>
    </form>
  );
}
