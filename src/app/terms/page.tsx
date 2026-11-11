import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service — Vanity",
};

const h2 = "mt-8 mb-2 text-base font-semibold text-zinc-900 dark:text-zinc-50";
const p = "text-sm leading-relaxed text-zinc-600 dark:text-zinc-400";

export default function TermsPage() {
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
          Terms of Service
        </h1>
        <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">Last updated August 2026</p>

        <p className={`${p} mt-6`}>
          Vanity is a sublet-listing and messaging platform for interns and
          new grads doing internships in NYC. By creating an account or using
          Vanity, you agree to these terms.
        </p>

        <h2 className={h2}>What Vanity is (and isn&apos;t)</h2>
        <p className={p}>
          Vanity helps renters and hosts find and message each other about
          sublets. We are not a party to any sublease or rental agreement,
          not a real estate broker, and we do not currently process rent
          payments or hold funds in escrow. Any agreement to sublet, and any
          exchange of money, is strictly between the renter and host.
        </p>

        <h2 className={h2}>Your responsibility to sublet legally</h2>
        <p className={p}>
          If you&apos;re listing a place to sublet, you&apos;re responsible
          for confirming you actually have the right to do so — including
          any consent required from your landlord or lease terms. Vanity
          does not verify this, and listing a sublet you&apos;re not
          entitled to offer is a violation of these terms.
        </p>

        <h2 className={h2}>Verification is limited</h2>
        <p className={p}>
          Accounts are verified only to the extent of confirming your email
          address and its domain (e.g. showing &quot;verified
          @company.com&quot;). We do not verify government ID, run
          background checks, or otherwise confirm anyone&apos;s real-world
          identity. Use your own judgment before meeting anyone or agreeing
          to a sublet.
        </p>

        <h2 className={h2}>Acceptable use</h2>
        <p className={p}>
          Don&apos;t use Vanity to post false or misleading listings,
          harass or discriminate against other users, attempt to bypass the
          in-app messaging or trust & safety features, or use the platform
          for anything illegal. We may remove content or suspend accounts
          that violate this.
        </p>

        <h2 className={h2}>Content you post</h2>
        <p className={p}>
          You keep ownership of listing descriptions, photos, and messages
          you post, but you&apos;re responsible for having the right to post
          them, and you grant Vanity the license needed to display that
          content within the app.
        </p>

        <h2 className={h2}>No warranty</h2>
        <p className={p}>
          Vanity is provided &quot;as is,&quot; without warranties of any
          kind. We don&apos;t guarantee listings are accurate, that
          matches will work out, or that the service will be
          uninterrupted or error-free.
        </p>

        <h2 className={h2}>Limitation of liability</h2>
        <p className={p}>
          To the fullest extent permitted by law, Vanity isn&apos;t liable
          for disputes, losses, or damages arising from a sublet
          arrangement, interactions between users, or use of the platform.
        </p>

        <h2 className={h2}>Changes</h2>
        <p className={p}>
          We may update these terms as the product evolves. Continued use
          of Vanity after a change means you accept the updated terms.
        </p>

        <h2 className={h2}>Contact</h2>
        <p className={p}>
          Questions about these terms? Reach out at{" "}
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
