/**
 * Name validation and display utilities.
 *
 * first_name + last_name are the canonical source of truth.
 * full_name is a derived/legacy field kept for backwards compatibility.
 */

export const NAME_MAX_LENGTH = 50;

/** Allowed characters: Unicode letters, spaces, hyphens, apostrophes */
const NAME_PATTERN = /^[\p{L}\s'\-]+$/u;

/** Leading/trailing punctuation */
const LEADING_TRAILING_PUNCT = /(^['\-])|(['\-]$)/;

/** Consecutive punctuation */
const CONSECUTIVE_PUNCT = /['\-]{2,}/;

export interface NameValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Normalize whitespace: trim + collapse internal runs to single space.
 */
export function normalizeName(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

/**
 * Validate a single name field (first or last).
 */
export function validateNameField(
  value: string,
  label: "First name" | "Last name",
): NameValidationResult {
  const trimmed = value.trim();

  if (!trimmed) {
    return { valid: false, error: `${label} is required.` };
  }

  if (trimmed.length > NAME_MAX_LENGTH) {
    return { valid: false, error: `${label} must be ${NAME_MAX_LENGTH} characters or fewer.` };
  }

  if (!NAME_PATTERN.test(trimmed)) {
    return { valid: false, error: `${label} can only contain letters, spaces, hyphens, and apostrophes.` };
  }

  if (LEADING_TRAILING_PUNCT.test(trimmed)) {
    return { valid: false, error: `${label} cannot start or end with a hyphen or apostrophe.` };
  }

  if (CONSECUTIVE_PUNCT.test(trimmed)) {
    return { valid: false, error: `${label} cannot contain consecutive hyphens or apostrophes.` };
  }

  return { valid: true };
}

/**
 * Build a display name from first/last or fall back to legacy full_name.
 */
export function getDisplayName(profile: {
  first_name?: string | null;
  last_name?: string | null;
  full_name?: string | null;
}): string {
  const first = profile.first_name?.trim();
  const last = profile.last_name?.trim();

  if (first && last) return `${first} ${last}`;
  if (first) return first;

  // Legacy fallback
  return profile.full_name?.trim() || "";
}

/**
 * Parse a full_name string into { first_name, last_name }.
 * Used for backfill / migration display.
 */
export function parseFullName(fullName: string): { first_name: string; last_name: string } {
  const normalized = normalizeName(fullName);
  const parts = normalized.split(" ");
  if (parts.length === 0 || !normalized) return { first_name: "", last_name: "" };
  return {
    first_name: parts[0],
    last_name: parts.slice(1).join(" "),
  };
}
