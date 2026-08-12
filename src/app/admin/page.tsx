import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime, formatPrice } from "@/lib/format";
import { ListingStatusBadge } from "@/components/listing-status-badge";
import { setListingApproved } from "./actions";

export const metadata: Metadata = {
  title: "Admin — Vanity",
};

export default async function AdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) {
    redirect("/");
  }

  const [{ data: listings }, { data: users }] = await Promise.all([
    supabase
      .from("listings")
      .select("*, host:profiles!host_id!inner(email, email_domain)")
      .order("created_at", { ascending: false }),
    supabase.from("profiles").select("*").order("created_at", { ascending: false }),
  ]);

  const thClass = "px-3 py-2 text-left font-medium text-zinc-500 dark:text-zinc-400";
  const tdClass = "px-3 py-2 align-top text-zinc-900 dark:text-zinc-50";

  return (
    <main className="flex flex-1 flex-col gap-10 px-6 py-8">
      <div className="mx-auto w-full max-w-4xl">
        <h1 className="mb-1 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Admin
        </h1>
        <p className="mb-8 text-sm text-zinc-500 dark:text-zinc-400">
          Manual trust & safety review — not part of the regular app.
        </p>

        <section className="mb-10">
          <h2 className="mb-3 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            Listings ({listings?.length ?? 0})
          </h2>
          <div className="overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="border-b border-zinc-200 dark:border-zinc-800">
                <tr>
                  <th className={thClass}>Posted</th>
                  <th className={thClass}>Neighborhood</th>
                  <th className={thClass}>Price</th>
                  <th className={thClass}>Host</th>
                  <th className={thClass}>Status</th>
                  <th className={thClass}>Approved</th>
                  <th className={thClass}></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-900">
                {listings?.map((listing) => (
                  <tr key={listing.id}>
                    <td className={tdClass}>{formatDateTime(listing.created_at)}</td>
                    <td className={tdClass}>{listing.neighborhood}</td>
                    <td className={tdClass}>{formatPrice(listing.price_monthly)}</td>
                    <td className={tdClass}>
                      <div>{listing.host.email}</div>
                      <div className="text-xs text-zinc-400">{listing.host.email_domain}</div>
                    </td>
                    <td className={tdClass}>
                      <ListingStatusBadge approved={listing.approved} status={listing.status} />
                    </td>
                    <td className={tdClass}>{listing.approved ? "Yes" : "No"}</td>
                    <td className={tdClass}>
                      <form action={setListingApproved.bind(null, listing.id, !listing.approved)}>
                        <button
                          type="submit"
                          className="rounded-lg border border-zinc-300 px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
                        >
                          {listing.approved ? "Unapprove" : "Approve"}
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
                {(!listings || listings.length === 0) && (
                  <tr>
                    <td className={tdClass} colSpan={7}>
                      No listings yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            Users ({users?.length ?? 0})
          </h2>
          <div className="overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800">
            <table className="w-full min-w-[520px] text-sm">
              <thead className="border-b border-zinc-200 dark:border-zinc-800">
                <tr>
                  <th className={thClass}>Joined</th>
                  <th className={thClass}>Email</th>
                  <th className={thClass}>Domain</th>
                  <th className={thClass}>Name</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-900">
                {users?.map((profile) => (
                  <tr key={profile.id}>
                    <td className={tdClass}>{formatDateTime(profile.created_at)}</td>
                    <td className={tdClass}>{profile.email}</td>
                    <td className={tdClass}>{profile.email_domain}</td>
                    <td className={tdClass}>{profile.display_name ?? "—"}</td>
                  </tr>
                ))}
                {(!users || users.length === 0) && (
                  <tr>
                    <td className={tdClass} colSpan={4}>
                      No users yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
