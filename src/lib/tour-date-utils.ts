/**
 * Shared tour request date/time formatting utilities.
 *
 * The canonical source of truth for a requested tour time is:
 *   - requested_start_at  (timestamptz stored in UTC)
 *   - requester_tz        (IANA timezone string, e.g. "America/Chicago")
 *
 * All displays convert the UTC value back into the requester's local clock
 * so the time the buyer chose is what everyone sees.
 */

/**
 * Format a tour's requested start datetime for display.
 *
 * @param requestedStartAt  ISO-8601 UTC timestamp (from DB timestamptz)
 * @param requesterTz       IANA timezone string (e.g. "America/Chicago")
 * @returns Formatted string like "Fri, Feb 6, 2026 at 6:00 PM"
 */
export function formatRequestedAt(
  requestedStartAt: string | null | undefined,
  requesterTz: string | null | undefined
): string {
  if (!requestedStartAt) return "Date not set";

  try {
    const date = new Date(requestedStartAt);
    if (isNaN(date.getTime())) return "Invalid date";

    const tz = requesterTz || undefined; // fallback to browser local if missing

    return new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZone: tz,
    }).format(date);
  } catch {
    // If the timezone string is invalid, fall back to UTC
    try {
      const date = new Date(requestedStartAt);
      return new Intl.DateTimeFormat("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      }).format(date);
    } catch {
      return requestedStartAt;
    }
  }
}

/**
 * Build a canonical UTC ISO timestamp from a local date string (YYYY-MM-DD)
 * and a time string (HH:MM) in the user's browser local timezone.
 *
 * @returns ISO-8601 string in UTC
 */
export function buildLocalDateTimeISO(dateISO: string, time: string): string {
  const timePart = time || "12:00";
  // Construct a local Date from the components
  const [year, month, day] = dateISO.split("-").map(Number);
  const [hours, minutes] = timePart.split(":").map(Number);
  const local = new Date(year, month - 1, day, hours, minutes, 0, 0);
  return local.toISOString();
}

/**
 * Check whether a given local date+time is in the past relative to NOW
 * in the browser's local timezone.
 *
 * @param dateISO  YYYY-MM-DD
 * @param time     HH:MM (24-hour)
 * @returns true if the datetime is in the past
 */
export function isDateTimeInPast(dateISO: string, time: string): boolean {
  const timePart = time || "12:00";
  const [year, month, day] = dateISO.split("-").map(Number);
  const [hours, minutes] = timePart.split(":").map(Number);
  const requested = new Date(year, month - 1, day, hours, minutes, 0, 0);
  return requested <= new Date();
}

/**
 * Get the user's IANA timezone and offset in minutes.
 */
export function getRequesterTimezone(): {
  tz: string;
  offsetMinutes: number;
} {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const offsetMinutes = new Date().getTimezoneOffset(); // negative for east of UTC
  return { tz, offsetMinutes };
}

/**
 * Format a date string for email display: "February 6, 2026 at 6:00 PM"
 */
export function formatRequestedAtForEmail(
  requestedStartAt: string | null | undefined,
  requesterTz: string | null | undefined
): string {
  if (!requestedStartAt) return "a requested date";

  try {
    const date = new Date(requestedStartAt);
    if (isNaN(date.getTime())) return "a requested date";

    const tz = requesterTz || undefined;

    return new Intl.DateTimeFormat("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZone: tz,
    }).format(date);
  } catch {
    return requestedStartAt;
  }
}

/**
 * Get today's local date in YYYY-MM-DD format.
 */
export function getLocalToday(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/**
 * Get the maximum selectable date (1 year from today) in YYYY-MM-DD format.
 */
export function getMaxDate(): string {
  const d = new Date();
  d.setFullYear(d.getFullYear() + 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
