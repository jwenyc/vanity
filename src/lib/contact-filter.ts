// Lightweight, server-side check for obvious contact info — and, separately,
// classic scam-payment red flags — in a message body. Not airtight (nothing
// text-based ever is), but it catches the common, low-effort cases.

const EMAIL_PATTERN = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;

// Looks for ~10+ digits, allowing common phone punctuation/spacing between
// them — catches "555-123-4567", "(555) 123 4567", "5551234567",
// "+1 555 123 4567" while leaving short numbers (prices, dates, zip codes)
// alone.
const PHONE_PATTERN = /(?:\+?\d[\s.()-]*){9,}\d/;

// Payment methods that are near-universal red flags in rental scams
// specifically because they're irreversible and hard to trace — unlike,
// say, Venmo or Zelle, which real roommates/hosts also use legitimately
// once they've actually agreed on a deal. Deliberately narrow to keep the
// false-positive rate low.
const SCAM_PAYMENT_PATTERN =
  /\b(wire transfers?|bank wires?|western union|money ?grams?|gift cards?|itunes cards?|google play cards?)\b/i;

export type ContactInfoKind = "email" | "phone" | "scam_payment";

export function findContactInfo(text: string): ContactInfoKind | null {
  if (EMAIL_PATTERN.test(text)) return "email";
  if (PHONE_PATTERN.test(text)) return "phone";
  if (SCAM_PAYMENT_PATTERN.test(text)) return "scam_payment";
  return null;
}

export function contactInfoWarning(kind: ContactInfoKind): string {
  switch (kind) {
    case "email":
      return "That looks like an email address. Keep contact info out of messages so everything stays in one place.";
    case "phone":
      return "That looks like a phone number. Keep contact info out of messages so everything stays in one place.";
    case "scam_payment":
      return "Wire transfers, gift cards, and similar payment methods are a major red flag for scams — they can't be traced or reversed. Never send money this way, and report this conversation if someone's pressuring you to.";
  }
}
