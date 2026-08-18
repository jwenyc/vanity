"use client";

import { useActionState, useState } from "react";
import type { Profile } from "@/lib/supabase/types";
import { SCHOOLS_AND_COMPANIES } from "@/lib/schools-and-companies";
import { Avatar } from "@/components/avatar";
import { updateProfile, type UpdateProfileState } from "./actions";

const initialState: UpdateProfileState = { status: "idle" };

const inputClass =
  "w-full rounded-xl border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-100";
const labelClass = "text-xs font-medium text-zinc-500 dark:text-zinc-400";

export function EditProfileForm({ profile }: { profile: Profile }) {
  const [state, formAction, pending] = useActionState(updateProfile, initialState);
  const [preview, setPreview] = useState<string | null>(null);
  const [removeAvatar, setRemoveAvatar] = useState(false);

  return (
    <form
      action={formAction}
      className="mb-8 flex flex-col gap-3 rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800"
    >
      <div className="flex flex-col gap-1.5">
        <span className={labelClass}>Photo</span>
        <div className="flex items-center gap-3">
          <Avatar
            avatarUrl={removeAvatar ? null : (preview ?? profile.avatar_url)}
            fallbackText={profile.display_name || profile.email_domain}
          />
          <div className="flex flex-col gap-1">
            <label className="cursor-pointer text-xs font-medium text-zinc-700 underline dark:text-zinc-300">
              Choose photo
              <input
                type="file"
                name="avatar"
                accept="image/png,image/jpeg,image/webp"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setPreview(URL.createObjectURL(file));
                    setRemoveAvatar(false);
                  }
                }}
              />
            </label>
            {(profile.avatar_url || preview) && !removeAvatar && (
              <button
                type="button"
                onClick={() => {
                  setPreview(null);
                  setRemoveAvatar(true);
                }}
                className="text-left text-xs font-medium text-zinc-400 underline hover:text-zinc-600 dark:hover:text-zinc-300"
              >
                Remove photo
              </button>
            )}
          </div>
        </div>
        {removeAvatar && <input type="hidden" name="removeAvatar" value="on" />}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="display_name" className={labelClass}>
          Name
        </label>
        <input
          id="display_name"
          name="display_name"
          defaultValue={profile.display_name ?? ""}
          placeholder="Your name"
          className={inputClass}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="school_or_company" className={labelClass}>
          School or company
        </label>
        <input
          id="school_or_company"
          name="school_or_company"
          list="schools-and-companies"
          defaultValue={profile.school_or_company ?? ""}
          placeholder="e.g. Google, Columbia University"
          className={inputClass}
        />
        <datalist id="schools-and-companies">
          {SCHOOLS_AND_COMPANIES.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
        <p className="text-xs text-zinc-400">
          Pick from the list or just type your own — it&apos;s free text either way.
        </p>
      </div>

      {state.status === "error" && (
        <p className="text-xs text-red-600 dark:text-red-400">{state.message}</p>
      )}
      {state.status === "success" && (
        <p className="text-xs text-emerald-600 dark:text-emerald-400">{state.message}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="self-start rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-700 disabled:opacity-60 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
      >
        {pending ? "Saving…" : "Save"}
      </button>
    </form>
  );
}
