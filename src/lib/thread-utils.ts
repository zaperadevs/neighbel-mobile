/**
 * Thread utility functions for canonical thread identity management.
 * 
 * CANONICAL RULE: One thread per pair of users (regardless of listingId).
 * thread_key = sorted participant IDs joined by ":"
 */

/**
 * Generates a canonical thread key for two participants.
 * Always returns the same key regardless of argument order.
 */
export function generateThreadKey(userIdA: string, userIdB: string): string {
  const sorted = [userIdA, userIdB].sort();
  return `${sorted[0]}:${sorted[1]}`;
}

/**
 * Extracts participant IDs from a thread key.
 */
export function parseThreadKey(threadKey: string): { userIdA: string; userIdB: string } {
  const [userIdA, userIdB] = threadKey.split(":");
  return { userIdA, userIdB };
}

/**
 * Checks if a user is a participant in a thread based on its key.
 */
export function isParticipant(threadKey: string, userId: string): boolean {
  const { userIdA, userIdB } = parseThreadKey(threadKey);
  return userIdA === userId || userIdB === userId;
}
