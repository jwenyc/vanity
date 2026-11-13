import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/types";

// Hit once a day by the Vercel cron job in vercel.json. Supabase's Free plan
// auto-pauses a project after about a week with no activity, which takes the
// whole site's data (sign-in, listings, messages) offline until someone
// manually restores it — so this makes one trivial real query every day to
// count as activity.
//
// Explicitly dynamic: if Next ever treated this as static it would run once
// at build time and then never touch the database again, defeating the point.
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    // A plain client, not the cookie-based server client — there's no
    // signed-in user here, and this shouldn't depend on one.
    const supabase = createClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    );

    // Head-only count: a real round trip to the database, no row data back.
    const { error } = await supabase
      .from("listings")
      .select("id", { count: "exact", head: true });

    if (error) {
      console.error("keepalive query failed:", error);
      return Response.json({ ok: false }, { status: 500 });
    }

    // While we're here: flip listings whose end date has passed to "expired".
    // Done after the keepalive query so a problem here (e.g. the SQL function
    // not installed yet) can never make the keepalive itself report failure.
    const { data: expired, error: expireError } = await supabase.rpc("expire_finished_listings");
    if (expireError) {
      console.error("expire_finished_listings failed:", expireError);
    }

    return Response.json({ ok: true, expired: expireError ? null : expired });
  } catch (error) {
    // E.g. the project is already paused and the hostname doesn't resolve —
    // a 500 here shows up as a failed run in Vercel's cron logs.
    console.error("keepalive failed:", error);
    return Response.json({ ok: false }, { status: 500 });
  }
}
