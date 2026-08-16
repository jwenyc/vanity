"use client";

import { deleteListing } from "./actions";

export function DeleteListingButton({ listingId }: { listingId: string }) {
  return (
    <form
      action={deleteListing.bind(null, listingId)}
      onSubmit={(e) => {
        if (
          !confirm(
            "Delete this listing? This also deletes any messages about it. This can't be undone.",
          )
        ) {
          e.preventDefault();
        }
      }}
    >
      <button
        type="submit"
        className="text-sm font-medium text-red-600 hover:underline dark:text-red-400"
      >
        Delete listing
      </button>
    </form>
  );
}
