import type { LandlordAware } from "@/lib/supabase/types";

// Kept optional and non-judgmental: many sublets happen without the landlord,
// and that's the host's call. The point is that renters get to see it.
export const LANDLORD_AWARE_OPTIONS: { value: LandlordAware; label: string }[] = [
  { value: "unspecified", label: "Prefer not to say" },
  { value: "yes", label: "Yes — my landlord / building knows and is fine with it" },
  { value: "no", label: "No — my landlord / building doesn't know" },
  { value: "not_required", label: "Not required — my lease allows subletting freely" },
];

// Short labels for the listing page. "unspecified" deliberately has none, so
// older listings and "prefer not to say" show nothing at all.
export const LANDLORD_AWARE_BADGE: Record<LandlordAware, string | null> = {
  unspecified: null,
  yes: "Landlord / building is aware",
  no: "Landlord / building not informed",
  not_required: "Landlord approval not required",
};
