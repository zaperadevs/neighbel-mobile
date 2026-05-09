// Canonical numeric caps for listing fields (beds, baths, sqft).
// Shared by NewListing, EditListing, and the DB check constraints.

export const LISTING_LIMITS = {
  beds:  { min: 0,   max: 20,    step: 1   },
  baths: { min: 0,   max: 10,    step: 0.5 },
  sqft:  { min: 100, max: 20_000, step: 50  },
  price: { min: 1_000, max: 50_000_000 },
  /** Max length for listing description text. */
  descriptionMax: 10_000,
} as const;

/** Dynamic step size for price scroll/stepper based on current value */
export function getPriceStep(currentPrice: number): number {
  if (currentPrice < 100_000) return 1_000;
  if (currentPrice < 500_000) return 5_000;
  if (currentPrice < 1_000_000) return 10_000;
  if (currentPrice < 5_000_000) return 25_000;
  return 100_000;
}

/** Validate price value. Returns error string or null. */
export function validatePrice(value: string): string | null {
  const n = parseFloat(value);
  if (isNaN(n) || !Number.isFinite(n)) return "Price must be a number.";
  if (n < LISTING_LIMITS.price.min || n > LISTING_LIMITS.price.max) {
    return `Price must be between $${LISTING_LIMITS.price.min.toLocaleString()} and $${LISTING_LIMITS.price.max.toLocaleString()}.`;
  }
  return null;
}

/** Validate beds value. Returns error string or null. */
export function validateBeds(value: string): string | null {
  const n = parseFloat(value);
  if (isNaN(n) || !Number.isInteger(n)) return "Beds must be a whole number.";
  if (n < LISTING_LIMITS.beds.min || n > LISTING_LIMITS.beds.max) {
    return `Beds must be between ${LISTING_LIMITS.beds.min} and ${LISTING_LIMITS.beds.max}.`;
  }
  return null;
}

/** Validate baths value. Returns error string or null. */
export function validateBaths(value: string): string | null {
  const n = parseFloat(value);
  if (isNaN(n)) return "Baths must be a number.";
  if (n < LISTING_LIMITS.baths.min || n > LISTING_LIMITS.baths.max) {
    return `Baths must be between ${LISTING_LIMITS.baths.min} and ${LISTING_LIMITS.baths.max}.`;
  }
  // Must be a multiple of 0.5
  if ((n * 2) % 1 !== 0) {
    return "Baths must be in 0.5 increments.";
  }
  return null;
}

/** Validate sqft value. Returns error string or null. */
export function validateSqft(value: string): string | null {
  const n = parseFloat(value);
  if (isNaN(n) || !Number.isInteger(n)) return "Square feet must be a whole number.";
  if (n < LISTING_LIMITS.sqft.min || n > LISTING_LIMITS.sqft.max) {
    return `Square feet must be between ${LISTING_LIMITS.sqft.min.toLocaleString()} and ${LISTING_LIMITS.sqft.max.toLocaleString()}.`;
  }
  return null;
}

/** Validate multi-family fields. Returns errors keyed by field name, or empty object. */
export function validateMultifamilyFields(
  propertyType: string,
  totalUnits: string,
  saleScope: string,
  unitLabel: string,
): Record<string, string> {
  const errs: Record<string, string> = {};
  if (propertyType !== "multi_family_2_4") return errs;

  if (!totalUnits || !["2", "3", "4"].includes(totalUnits)) {
    errs.multifamily_total_units = "Select the total number of units (2–4).";
  }
  if (!saleScope || !["entire_property", "single_unit"].includes(saleScope)) {
    errs.multifamily_sale_scope = "Select what is being sold.";
  }
  if (saleScope === "single_unit") {
    const trimmed = unitLabel.trim();
    if (!trimmed) {
      errs.multifamily_unit_label = "Unit label is required for single-unit sales.";
    } else if (trimmed.length > 20) {
      errs.multifamily_unit_label = "Unit label must be 20 characters or less.";
    }
  }
  return errs;
}
