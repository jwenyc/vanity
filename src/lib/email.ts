import { Resend } from "resend";

// Same verified sending domain already used for Supabase's magic-link
// emails (see supabase/schema.sql notes / SMTP settings in the Supabase
// dashboard) — just via Resend's API directly this time instead of SMTP,
// since this is the app itself sending, not Supabase Auth.
const FROM = "Vanity <notifications@vanitysublets.com>";
const SITE_URL = "https://vanitysublets.com";

// Heading/body text can include user-typed values (e.g. a neighborhood
// name), so it is escaped before going into the HTML email.
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

let client: Resend | null = null;
function getClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  if (!client) client = new Resend(apiKey);
  return client;
}

// Every notification call goes through here so a missing/invalid API key
// (e.g. local dev without one configured) degrades to a harmless no-op
// with a console warning, instead of crashing the server action that
// triggered it. Sending an email is a nice-to-have side effect of
// messaging/offers, never something that should block the actual action.
export async function sendNotificationEmail(params: {
  to: string;
  subject: string;
  heading: string;
  body: string;
  ctaLabel: string;
  ctaPath: string;
}) {
  const resend = getClient();
  if (!resend) {
    console.warn("RESEND_API_KEY not set — skipping notification email:", params.subject);
    return;
  }

  const ctaUrl = `${SITE_URL}${params.ctaPath}`;

  try {
    await resend.emails.send({
      from: FROM,
      to: params.to,
      subject: params.subject,
      html: `
        <div style="font-family: Arial, Helvetica, sans-serif; max-width: 480px; margin: 0 auto; color: #2b211c;">
          <h1 style="font-size: 18px; margin: 0 0 12px;">${escapeHtml(params.heading)}</h1>
          <p style="font-size: 14px; line-height: 1.5; margin: 0 0 20px;">${escapeHtml(params.body)}</p>
          <a href="${ctaUrl}" style="display: inline-block; background: #33241d; color: #ffffff; text-decoration: none; font-size: 14px; font-weight: 600; padding: 10px 20px; border-radius: 10px;">${escapeHtml(params.ctaLabel)}</a>
          <p style="font-size: 12px; color: #78716c; margin-top: 28px;">Vanity — sublets for interns and new grads in NYC.</p>
        </div>
      `,
    });
  } catch (error) {
    // Never let a failed notification email break the message/offer action
    // that triggered it — just log it.
    console.error("Failed to send notification email:", error);
  }
}
