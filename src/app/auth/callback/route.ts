import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { safeNextPath } from "@/lib/safe-next-path";

// Supabase redirects here after the user clicks their magic link, with a
// one-time `code` query param that we exchange for a real session.
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const next = safeNextPath(searchParams.get("next"));

  // Sign-in emails link here with a `token_hash` (so the link in the email
  // points at our own domain, not Supabase's). Hand off to a page with a
  // button instead of using the token right away: email security scanners
  // open links automatically, and a one-time token would be used up by them.
  if (tokenHash) {
    const type = searchParams.get("type") ?? "email";
    const params = new URLSearchParams({ token_hash: tokenHash, type, next });
    return NextResponse.redirect(`${origin}/auth/confirm?${params.toString()}`);
  }

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
}
