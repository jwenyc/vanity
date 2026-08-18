// Validates a `?next=` redirect target. Only ever allow a same-site
// relative path — never an absolute URL — or `?next=https://evil.com`
// becomes an open-redirect vector after sign-in.
export function safeNextPath(value: string | null | undefined): string {
  if (!value) return "/";
  if (!value.startsWith("/") || value.startsWith("//")) return "/";
  return value;
}
