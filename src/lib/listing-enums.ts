/**
 * Canonical listing enums — single source of truth.
 *
 * Used by BOTH listing creation forms AND Discover page filters.
 * Do NOT introduce alternate spellings, alias maps, or silent mappings.
 */

// ─── Home Type ───────────────────────────────────────────────────
export const HOME_TYPES = [
  { value: "house", label: "House" },
  { value: "condo", label: "Condo" },
  { value: "townhouse", label: "Townhouse" },
  { value: "multi_family_2_4", label: "Multi-Family (2–4 units)" },
] as const;

export type HomeTypeValue = (typeof HOME_TYPES)[number]["value"];

const HOME_TYPE_VALUES = new Set<string>(HOME_TYPES.map((t) => t.value));

/** Returns true if the value is one of the canonical home type values. */
export function isValidHomeType(value: unknown): value is HomeTypeValue {
  return typeof value === "string" && HOME_TYPE_VALUES.has(value);
}

/**
 * Throws if value is not a canonical home type.
 * Use in listing creation submit path to hard-fail on invalid data.
 */
export function assertValidHomeType(value: unknown): asserts value is HomeTypeValue {
  if (!isValidHomeType(value)) {
    throw new Error(
      `Invalid home type "${String(value)}". Allowed: ${HOME_TYPES.map((t) => t.value).join(", ")}`,
    );
  }
}

/** Get the display label for a canonical home type value. Returns the value itself as fallback. */
export function getHomeTypeLabel(value: string): string {
  const found = HOME_TYPES.find((t) => t.value === value);
  return found ? found.label : value;
}

/**
 * Build a precise multi-family label for display on cards and detail pages.
 * Falls back to plain "Multi-Family" when detail fields are missing.
 */
export function getMultifamilyLabel(opts: {
  multifamily_total_units?: number | null;
  multifamily_sale_scope?: string | null;
  multifamily_unit_label?: string | null;
}): string {
  const { multifamily_total_units, multifamily_sale_scope, multifamily_unit_label } = opts;

  if (!multifamily_total_units || !multifamily_sale_scope) {
    return "Multi-Family";
  }

  if (multifamily_sale_scope === "entire_property") {
    return `Multi-Family • ${multifamily_total_units} Units Total`;
  }

  if (multifamily_sale_scope === "single_unit" && multifamily_unit_label) {
    return `Multi-Family • ${multifamily_unit_label} of ${multifamily_total_units}`;
  }

  return "Multi-Family";
}

// ─── Beds filter thresholds (Discover filters only) ──────────────
export const BEDS_FILTER_OPTIONS = [
  { value: "any", label: "Any Beds", threshold: null },
  { value: "1_plus", label: "1+ beds", threshold: 1 },
  { value: "2_plus", label: "2+ beds", threshold: 2 },
  { value: "3_plus", label: "3+ beds", threshold: 3 },
  { value: "4_plus", label: "4+ beds", threshold: 4 },
  { value: "5_plus", label: "5+ beds", threshold: 5 },
] as const;

// ─── Baths filter thresholds (Discover filters only) ─────────────
export const BATHS_FILTER_OPTIONS = [
  { value: "any", label: "Any Baths", threshold: null },
  { value: "1_plus", label: "1+ baths", threshold: 1 },
  { value: "1_5_plus", label: "1.5+ baths", threshold: 1.5 },
  { value: "2_plus", label: "2+ baths", threshold: 2 },
  { value: "3_plus", label: "3+ baths", threshold: 3 },
  { value: "4_plus", label: "4+ baths", threshold: 4 },
] as const;

/** Resolve a beds filter value to its numeric threshold (null = any). */
export function getBedsThreshold(filterValue: string): number | null {
  const opt = BEDS_FILTER_OPTIONS.find((o) => o.value === filterValue);
  return opt?.threshold ?? null;
}

/** Resolve a baths filter value to its numeric threshold (null = any). */
export function getBathsThreshold(filterValue: string): number | null {
  const opt = BATHS_FILTER_OPTIONS.find((o) => o.value === filterValue);
  return opt?.threshold ?? null;
}
