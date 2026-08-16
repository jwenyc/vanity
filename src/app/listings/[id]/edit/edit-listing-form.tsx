"use client";

import { useActionState } from "react";
import { NYC_NEIGHBORHOODS } from "@/lib/nyc-neighborhoods";
import type { Listing } from "@/lib/supabase/types";
import { updateListing, type UpdateListingState } from "../actions";

const inputClass =
  "w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-base text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-100";
const labelClass = "text-sm font-medium text-zinc-700 dark:text-zinc-300";

const initialState: UpdateListingState = { status: "idle" };

export function EditListingForm({ listing }: { listing: Listing }) {
  const boundAction = updateListing.bind(null, listing.id);
  const [state, formAction, pending] = useActionState(boundAction, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <label htmlFor="neighborhood" className={labelClass}>
          Neighborhood
        </label>
        <input
          id="neighborhood"
          name="neighborhood"
          list="neighborhoods"
          required
          defaultValue={listing.neighborhood}
          className={inputClass}
        />
        <datalist id="neighborhoods">
          {NYC_NEIGHBORHOODS.map((n) => (
            <option key={n} value={n} />
          ))}
        </datalist>
        <p className="text-xs text-zinc-400">
          Neighborhood only — the exact address is shared after a match is confirmed.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="price_monthly" className={labelClass}>
          Price per month
        </label>
        <div className="relative">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400">
            $
          </span>
          <input
            id="price_monthly"
            name="price_monthly"
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            required
            defaultValue={listing.price_monthly}
            className={`${inputClass} pl-8`}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <label htmlFor="start_date" className={labelClass}>
            Available from
          </label>
          <input
            id="start_date"
            name="start_date"
            type="date"
            required
            defaultValue={listing.start_date}
            className={inputClass}
          />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="end_date" className={labelClass}>
            Available until
          </label>
          <input
            id="end_date"
            name="end_date"
            type="date"
            required
            defaultValue={listing.end_date}
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <label htmlFor="bedrooms" className={labelClass}>
            Bedrooms
          </label>
          <input
            id="bedrooms"
            name="bedrooms"
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            required
            defaultValue={listing.bedrooms}
            className={inputClass}
          />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="bathrooms" className={labelClass}>
            Bathrooms
          </label>
          <input
            id="bathrooms"
            name="bathrooms"
            type="number"
            inputMode="decimal"
            min={0}
            step={0.5}
            required
            defaultValue={listing.bathrooms}
            className={inputClass}
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="description" className={labelClass}>
          Description
        </label>
        <textarea
          id="description"
          name="description"
          required
          rows={5}
          defaultValue={listing.description}
          className={inputClass}
        />
      </div>

      {listing.photos.length > 0 && (
        <div className="flex flex-col gap-2">
          <span className={labelClass}>Current photos</span>
          <div className="grid grid-cols-3 gap-2">
            {listing.photos.map((url) => (
              <label key={url} className="group relative cursor-pointer">
                {/* eslint-disable-next-line @next/next/no-img-element -- external Supabase Storage URLs */}
                <img
                  src={url}
                  alt=""
                  className="aspect-square w-full rounded-lg object-cover"
                />
                <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-black/0 transition-colors group-has-[:checked]:bg-black/60">
                  <span className="hidden text-xs font-medium text-white group-has-[:checked]:block">
                    Removing
                  </span>
                </div>
                <input type="checkbox" name="removePhotos" value={url} className="sr-only" />
              </label>
            ))}
          </div>
          <p className="text-xs text-zinc-400">Click a photo to mark it for removal.</p>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <label htmlFor="photos" className={labelClass}>
          Add more photos <span className="font-normal text-zinc-400">(optional)</span>
        </label>
        <input
          id="photos"
          name="photos"
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          multiple
          className="w-full rounded-xl border border-dashed border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-500 file:mr-3 file:rounded-lg file:border-0 file:bg-zinc-900 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-400 dark:file:bg-white dark:file:text-zinc-900"
        />
      </div>

      {state.status === "error" && (
        <p className="text-sm text-red-600 dark:text-red-400">{state.message}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-zinc-900 px-4 py-3 text-base font-semibold text-white transition-colors hover:bg-zinc-700 disabled:opacity-60 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
      >
        {pending ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}
