/**
 * Canonical listing utilities per MASTER SYSTEM SPEC
 * 
 * SINGLE SOURCE OF TRUTH for:
 * - Photo normalization
 * - Agent attribution logic
 * - Listing data shape helpers
 */

/**
 * Normalize listing photos to a consistent string[] format
 * 
 * Per MASTER SYSTEM SPEC:
 * - listing.photos MUST be the single source of truth
 * - An ordered array (index 0 is the cover)
 * - Each entry is either: string URL OR object { url: string, ... }
 * - The UI MUST handle BOTH shapes safely
 * 
 * @param photos - Raw photos data (string[], {url}[], or mixed)
 * @returns string[] - Array of valid URL strings
 */
export function normalizeListingPhotos(
  photos: unknown
): string[] {
  if (!photos) {
    return [];
  }

  // If not an array, return empty
  if (!Array.isArray(photos)) {
    return [];
  }

  const validUrls: string[] = [];

  for (const photo of photos) {
    if (typeof photo === "string" && photo.trim()) {
      validUrls.push(photo.trim());
    } else if (photo && typeof photo === "object" && "url" in photo) {
      const url = (photo as { url: string }).url;
      if (typeof url === "string" && url.trim()) {
        validUrls.push(url.trim());
      }
    } else if (photo && typeof photo === "object" && "signedUrl" in photo) {
      const signedUrl = (photo as { signedUrl: string }).signedUrl;
      if (typeof signedUrl === "string" && signedUrl.trim()) {
        validUrls.push(signedUrl.trim());
      }
    }
  }

  return validUrls;
}

/**
 * Get the cover photo URL (first photo) or placeholder
 * 
 * @param photos - Normalized photos array
 * @param placeholder - Fallback placeholder URL
 * @returns string - Cover photo URL or placeholder
 */
export function getCoverPhoto(
  photos: string[],
  placeholder: string = "/placeholder.svg"
): string {
  return photos.length > 0 ? photos[0] : placeholder;
}

/**
 * Determine if a listing is agent-listed (vs FSBO)
 * 
 * Per MASTER SYSTEM SPEC:
 * A listing is "Agent-listed" if ANY of these are true:
 * - listing.agent_user_id is NOT NULL
 * - listing.is_fsbo is explicitly false AND has owner
 * 
 * @param listing - Listing data with agent fields
 * @returns boolean - True if agent-listed
 */
export function isAgentListed(listing: {
  agent_user_id?: string | null;
  is_fsbo?: boolean;
}): boolean {
  // Primary check: has agent_user_id
  if (listing.agent_user_id) {
    return true;
  }

  // If is_fsbo is explicitly true, it's FSBO
  if (listing.is_fsbo === true) {
    return false;
  }

  // Default: if no agent and not explicitly FSBO, treat as FSBO
  return false;
}

/**
 * Get the canonical "Listed by" label for a listing
 * 
 * Per MASTER SYSTEM SPEC:
 * IF listing.agentUserId exists:
 * - Show: "Listed by {{Agent Full Name}}"
 * - Name is fetched from users table by users.id = listing.agentUserId
 * IF FSBO with owner name:
 * - Show: "Listed by {{Owner Full Name}} (For Sale By Owner)"
 * ELSE:
 * - Show: "Listed by For Sale By Owner"
 * 
 * @param agentName - Agent's full name (if available)
 * @param ownerName - Owner's full name (if available, for FSBO)
 * @param hasAgent - Whether the listing has an agent
 * @param isFsbo - Whether the listing is FSBO
 * @returns string - The attribution name
 */
export function getListedByName(
  agentName: string | null | undefined,
  hasAgent: boolean,
  ownerName?: string | null | undefined,
  isFsbo?: boolean
): string {
  if (hasAgent) {
    return agentName || "Agent";
  }
  if (isFsbo && ownerName) {
    return ownerName;
  }
  return "For Sale By Owner";
}

/**
 * Check if a listing is FSBO (For Sale By Owner)
 * 
 * A listing is FSBO if:
 * - is_fsbo is explicitly true, OR
 * - No agent_user_id is assigned
 */
export function isFSBOListing(listing: {
  is_fsbo?: boolean;
  agent_user_id?: string | null;
}): boolean {
  return listing.is_fsbo === true || !listing.agent_user_id;
}

/**
 * Format price for display
 * 
 * @param price - Price in dollars
 * @returns string - Formatted price (e.g., "$1,250,000")
 */
export function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(price);
}
