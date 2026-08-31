import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { EditListingForm } from "./edit-listing-form";

export const metadata: Metadata = {
  title: "Edit listing — Vanity",
};

export default async function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: listing } = await supabase.from("listings").select("*").eq("id", id).single();

  if (!listing) {
    notFound();
  }

  if (listing.host_id !== user.id) {
    redirect(`/listings/${id}`);
  }

  return (
    <main className="flex flex-1 flex-col px-6 py-10">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8">
          <h1 className="text-2xl font-serif font-medium tracking-tight text-zinc-900 dark:text-zinc-50">
            Edit your listing
          </h1>
        </div>
        <EditListingForm listing={listing} />
      </div>
    </main>
  );
}
