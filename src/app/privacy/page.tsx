import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy — Vanity",
};

const h2 = "mt-8 mb-2 text-base font-semibold text-zinc-900 dark:text-zinc-50";
const p = "text-sm leading-relaxed text-zinc-600 dark:text-zinc-400";

export default function PrivacyPage() {
  return (
    <main className="flex flex-1 flex-col px-6 py-10">
      <div className="mx-auto w-full max-w-2xl">
        <Link
          href="/"
          className="mb-6 inline-block text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
        >
          ← Back to Vanity
        </Link>

        <h1 className="text-2xl font-serif font-medium tracking-tight text-zinc-900 dark:text-zinc-50">
          Privacy Policy
        </h1>
        <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">Last updated August 2026</p>

        <p className={`${p} mt-6`}>
          This explains what Vanity collects, why, and how it&apos;s used.
        </p>

        <h2 className={h2}>What we collect</h2>
        <p className={p}>
          Your email address (used to sign in and derive your verified
          domain badge), an optional display name and school/company you
          add to your profile, listing details and photos you post, and
          messages you send within the app. We also collect basic usage
          analytics (pages visited, general traffic) via Vercel Analytics,
          which doesn&apos;t use cookies or track you individually.
        </p>

        <h2 className={h2}>How we use it</h2>
        <p className={p}>
          To run the marketplace: showing your verified domain badge,
          letting you post and browse listings, delivering messages between
          renters and hosts, sending you sign-in links and relevant
          notifications, and manually reviewing new listings/accounts for
          trust & safety before they go live.
        </p>

        <h2 className={h2}>What we don&apos;t do</h2>
        <p className={p}>
          We don&apos;t sell your personal information to third parties.
          Your real email address and phone number are never shown to
          other users in the app — only your verified domain (e.g.
          &quot;@company.com&quot;) is visible. Messages are filtered to
          discourage sharing contact info like phone numbers or emails
          within them.
        </p>

        <h2 className={h2}>Who we share data with</h2>
        <p className={p}>
          Vanity is built on a small set of infrastructure providers who
          process data on our behalf: Supabase (authentication, database,
          and photo storage), Resend (sending sign-in and notification
          emails), and Vercel (hosting and analytics). We don&apos;t share
          your data with anyone beyond what&apos;s needed to run the app.
        </p>

        <h2 className={h2}>Data retention & deletion</h2>
        <p className={p}>
          We keep your account data as long as your account is active. To
          request deletion of your account and associated data, email{" "}
          <a
            href="mailto:jerrywen2003@gmail.com"
            className="text-zinc-900 underline dark:text-zinc-50"
          >
            jerrywen2003@gmail.com
          </a>{" "}
          — self-serve account deletion isn&apos;t built yet, but we&apos;ll
          handle requests promptly.
        </p>

        <h2 className={h2}>Children&apos;s privacy</h2>
        <p className={p}>
          Vanity is intended for people 18 and older (typical of the
          internship/new-grad audience it&apos;s built for) and isn&apos;t
          directed at children.
        </p>

        <h2 className={h2}>Changes</h2>
        <p className={p}>
          We may update this policy as the product evolves. Material
          changes will be reflected here with an updated date.
        </p>

        <h2 className={h2}>Contact</h2>
        <p className={p}>
          Questions about this policy? Reach out at{" "}
          <a
            href="mailto:jerrywen2003@gmail.com"
            className="text-zinc-900 underline dark:text-zinc-50"
          >
            jerrywen2003@gmail.com
          </a>
          .
        </p>
      </div>
    </main>
  );
}
