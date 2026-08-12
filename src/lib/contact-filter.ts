// Lightweight, server-side check for obvious contact info in a message
// body — reinforces "keep all contact inside the app" without needing any
// external service. Not airtight (nothing text-based ever is), but it
// catches the common, low-effort cases.

const EMAIL_PATTERN = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;

// Looks for ~10+ digits, allowing common phone punctuation/spacing between
// them — catches "555-123-4567", "(555) 123 4567", "5551234567",
// "+1 555 123 4567" while leaving short numbers (prices, dates, zip codes)
// alone.
const PHONE_PATTERN = /(?:\+?\d[\s.()-]*){9,}\d/;

export type ContactInfoKind = "email" | "phone";

export function findContactInfo(text: string): ContactInfoKind | null {
  if (EMAIL_PATTERN.test(text)) return "email";
  if (PHONE_PATTERN.test(text)) return "phone";
  return null;
}

export function contactInfoWarning(kind: ContactInfoKind): string {
  return kind === "email"
    ? "That looks like an email address. Keep contact info out of messages so everything stays in one place."
    : "That looks like a phone number. Keep contact info out of messages so everything stays in one place.";
}
