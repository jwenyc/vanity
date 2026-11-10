const priceFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function formatPrice(monthly: number): string {
  return `${priceFormatter.format(monthly)}/mo`;
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
});

const dateFormatterWithYear = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

// Dates come back from Postgres as "YYYY-MM-DD"; parse as local (not UTC) so
// the displayed day never shifts by a timezone off-by-one.
function parseDateOnly(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function formatDateRange(start: string, end: string): string {
  const startDate = parseDateOnly(start);
  const endDate = parseDateOnly(end);
  return `${dateFormatter.format(startDate)} – ${dateFormatterWithYear.format(endDate)}`;
}

const timeFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

// With no timeZone this uses whatever zone the code is running in — which on
// the server is UTC, not the viewer's. For anything shown to a person use the
// <LocalDateTime> component instead, which renders in the viewer's own zone.
const zonedFormatters = new Map<string, Intl.DateTimeFormat>();

export function formatDateTime(isoTimestamp: string, timeZone?: string): string {
  if (!timeZone) return timeFormatter.format(new Date(isoTimestamp));
  let formatter = zonedFormatters.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZone,
    });
    zonedFormatters.set(timeZone, formatter);
  }
  return formatter.format(new Date(isoTimestamp));
}

export function formatBedBath(bedrooms: number, bathrooms: number): string {
  const bed = bedrooms === 0 ? "Studio" : `${bedrooms} bed${bedrooms === 1 ? "" : "s"}`;
  const bath = `${bathrooms} bath${bathrooms === 1 ? "" : "s"}`;
  return `${bed} · ${bath}`;
}
