/**
 * Listing imagery for RN. Swap for Supabase storage URLs when wired.
 */
const PLACEHOLDER =
  'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1200&q=80';

export const listingImages: Record<string, string[]> = {
  'listing-1': [PLACEHOLDER],
  'listing-2': [PLACEHOLDER],
  'listing-3': [PLACEHOLDER],
  'listing-4': [PLACEHOLDER],
  'listing-5': [PLACEHOLDER],
  'listing-6': [PLACEHOLDER],
};

export function getListingImages(listingId: string): string[] {
  return listingImages[listingId] ?? [PLACEHOLDER];
}

export function getListingImage(listingId: string): string {
  const images = listingImages[listingId];
  return images?.[0] ?? PLACEHOLDER;
}
