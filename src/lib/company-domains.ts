// Cosmetic only — display names for company landing pages
// (/companies/[domain]). This never affects the actual email-domain trust
// badge, which always comes straight from a user's real, verified email.
//
// Kept intentionally small and high-confidence rather than guessing at
// dozens of corporate email domains we can't verify — anything not listed
// here falls back to deriveCompanyName(), so every domain still works.
const KNOWN_COMPANY_NAMES: Record<string, string> = {
  "google.com": "Google",
  "amazon.com": "Amazon",
  "apple.com": "Apple",
  "microsoft.com": "Microsoft",
  "netflix.com": "Netflix",
  "meta.com": "Meta",
  "salesforce.com": "Salesforce",
  "adobe.com": "Adobe",
  "airbnb.com": "Airbnb",
  "uber.com": "Uber",
  "stripe.com": "Stripe",
  "spotify.com": "Spotify",
  "bloomberg.com": "Bloomberg",
  "ibm.com": "IBM",
  "goldmansachs.com": "Goldman Sachs",
  "morganstanley.com": "Morgan Stanley",
  "jpmorgan.com": "JPMorgan",
  "mckinsey.com": "McKinsey & Company",
  "bain.com": "Bain & Company",
  "bcg.com": "BCG",
  "deloitte.com": "Deloitte",
  "pwc.com": "PwC",
  "ey.com": "EY",
  "kpmg.com": "KPMG",
  "accenture.com": "Accenture",
  "columbia.edu": "Columbia University",
  "nyu.edu": "NYU",
  "cornell.edu": "Cornell",
};

// Best-effort readable name from a bare domain, e.g. "some-startup.io" ->
// "Some Startup". Not guaranteed accurate branding (e.g. won't know to
// capitalize "eBay"), but always produces something reasonable.
function deriveCompanyName(domain: string): string {
  const withoutTld = domain.replace(/\.(com|org|net|io|co|ai|edu|xyz)$/i, "");
  return withoutTld
    .split(/[-.]/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function getCompanyDisplayName(domain: string): string {
  const normalized = domain.toLowerCase().trim();
  return KNOWN_COMPANY_NAMES[normalized] ?? deriveCompanyName(normalized);
}
