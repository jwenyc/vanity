import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ListingForm } from "./listing-form";

export const metadata: Metadata = {
  title: "Post a sublet — Vanity",
};

export default async function NewListingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <main className="flex flex-1 flex-col px-6 py-10">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8">
          <h1 className="text-2xl font-serif font-medium tracking-tight text-zinc-900 dark:text-zinc-50">
            Post your sublet
          </h1>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
            Takes about two minutes.
          </p>
        </div>
        <ListingForm />
      </div>
    </main>
  );
}
