"use client";

import { useActionState, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Offer } from "@/lib/supabase/types";
import { formatPrice } from "@/lib/format";
import { LocalDateTime } from "@/components/local-time";
import { counterOffer, makeOffer, respondToOffer, type OfferFormState } from "./offer-actions";

const initialState: OfferFormState = { status: "idle" };

export function OfferPanel({
  threadId,
  currentUserRole,
  listingActive,
  initialOffers,
}: {
  threadId: string;
  currentUserRole: "renter" | "host";
  listingActive: boolean;
  initialOffers: Offer[];
}) {
  // Same live-overlay pattern as MessageList: the server snapshot is the
  // source of truth (refreshed via revalidatePath after my own actions),
  // and Realtime fills in anything the other side does while I'm just
  // sitting on the page.
  const [liveOffers, setLiveOffers] = useState<Offer[]>([]);
  const [prevInitial, setPrevInitial] = useState(initialOffers);
  if (initialOffers !== prevInitial) {
    setPrevInitial(initialOffers);
    setLiveOffers([]);
  }

  const merged = new Map<string, Offer>();
  for (const o of initialOffers) merged.set(o.id, o);
  for (const o of liveOffers) merged.set(o.id, o);
  const offers = Array.from(merged.values()).sort(
    (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
  );

  useEffect(() => {
    const supabase = createClient();
    let channel: ReturnType<typeof supabase.channel> | undefined;
    let cancelled = false;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (cancelled || !session) return;
      supabase.realtime.setAuth(session.access_token);

      const upsert = (row: Offer) =>
        setLiveOffers((prev) => [...prev.filter((o) => o.id !== row.id), row]);

      channel = supabase
        .channel(`offers:${threadId}`)
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "offers", filter: `thread_id=eq.${threadId}` },
          (payload) => upsert(payload.new as Offer),
        )
        .on(
          "postgres_changes",
          { event: "UPDATE", schema: "public", table: "offers", filter: `thread_id=eq.${threadId}` },
          (payload) => upsert(payload.new as Offer),
        )
        .subscribe();
    });

    return () => {
      cancelled = true;
      if (channel) supabase.removeChannel(channel);
    };
  }, [threadId]);

  const pending = offers.find((o) => o.status === "pending");
  const accepted = offers.find((o) => o.status === "accepted");
  const otherRoleLabel = currentUserRole === "renter" ? "Host" : "Renter";

  return (
    <div className="mx-auto w-full max-w-md px-6 pt-6">
      <div className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-card dark:bg-zinc-900">
        <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Rent offer</p>

        {accepted && (
          <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
            ✓ Offer of {formatPrice(accepted.amount)} accepted
          </p>
        )}

        {!accepted && pending && (
          <PendingOfferCard
            offer={pending}
            threadId={threadId}
            isMine={pending.proposed_by === currentUserRole}
            otherRoleLabel={otherRoleLabel}
          />
        )}

        {!accepted && !pending && listingActive && <OfferForm threadId={threadId} />}

        {!accepted && !pending && !listingActive && (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">This listing isn&apos;t accepting offers right now.</p>
        )}

        <OfferHistory offers={offers} excludeId={pending?.id ?? accepted?.id} currentUserRole={currentUserRole} />
      </div>
    </div>
  );
}

function OfferForm({ threadId, offerToCounter }: { threadId: string; offerToCounter?: Offer }) {
  const action = offerToCounter
    ? counterOffer.bind(null, threadId, offerToCounter.id)
    : makeOffer.bind(null, threadId);
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <span className="text-sm text-zinc-500 dark:text-zinc-400">$</span>
        <input
          type="number"
          name="amount"
          min="1"
          step="1"
          placeholder="Monthly rent"
          required
          className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-100"
        />
      </div>
      <input
        type="text"
        name="note"
        placeholder="Optional note (e.g. move-in date)"
        className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-100"
      />
      {state.status === "error" && (
        <p className="text-xs text-red-600 dark:text-red-400">{state.message}</p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="self-start rounded-lg bg-accent-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-accent-700 disabled:opacity-60"
      >
        {pending ? "Sending…" : offerToCounter ? "Send counter-offer" : "Make an offer"}
      </button>
    </form>
  );
}

function PendingOfferCard({
  offer,
  threadId,
  isMine,
  otherRoleLabel,
}: {
  offer: Offer;
  threadId: string;
  isMine: boolean;
  otherRoleLabel: string;
}) {
  const [countering, setCountering] = useState(false);

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-zinc-900 dark:text-zinc-50">
        {isMine ? "You" : otherRoleLabel} offered <span className="font-semibold">{formatPrice(offer.amount)}</span>
      </p>
      {offer.note && <p className="text-sm text-zinc-500 dark:text-zinc-400">{offer.note}</p>}
      <p className="text-xs text-zinc-500 dark:text-zinc-400"><LocalDateTime iso={offer.created_at} /></p>

      {isMine ? (
        <p className="text-xs text-zinc-500 dark:text-zinc-400">Waiting for {otherRoleLabel.toLowerCase()} to respond…</p>
      ) : countering ? (
        <OfferForm threadId={threadId} offerToCounter={offer} />
      ) : (
        <div className="flex gap-2">
          <form action={respondToOffer.bind(null, threadId, offer.id, "accepted")}>
            <button
              type="submit"
              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-500"
            >
              Accept
            </button>
          </form>
          <button
            type="button"
            onClick={() => setCountering(true)}
            className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
          >
            Counter
          </button>
          <form action={respondToOffer.bind(null, threadId, offer.id, "declined")}>
            <button
              type="submit"
              className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-semibold text-zinc-500 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-900"
            >
              Decline
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

function OfferHistory({
  offers,
  excludeId,
  currentUserRole,
}: {
  offers: Offer[];
  excludeId?: string;
  currentUserRole: "renter" | "host";
}) {
  const past = offers.filter((o) => o.id !== excludeId).reverse();
  if (past.length === 0) return null;

  const statusLabel: Record<Offer["status"], string> = {
    pending: "pending",
    accepted: "accepted",
    declined: "declined",
    countered: "countered",
  };

  return (
    <details className="text-xs text-zinc-500 dark:text-zinc-400">
      <summary className="cursor-pointer select-none">Offer history ({past.length})</summary>
      <ul className="mt-2 flex flex-col gap-1">
        {past.map((o) => (
          <li key={o.id}>
            {o.proposed_by === currentUserRole ? "You" : "They"} offered {formatPrice(o.amount)} —{" "}
            {statusLabel[o.status]}
          </li>
        ))}
      </ul>
    </details>
  );
}
