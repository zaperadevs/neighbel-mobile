import type { SupabaseClient } from "@supabase/supabase-js";

export function querySavedListingIds(client: SupabaseClient, userId: string) {
  return client.from("saved_listings").select("listing_id").eq("user_id", userId);
}

export function deleteSavedListingRow(client: SupabaseClient, userId: string, listingId: string) {
  return client.from("saved_listings").delete().eq("user_id", userId).eq("listing_id", listingId);
}

export function insertSavedListingRow(client: SupabaseClient, userId: string, listingId: string) {
  return client.from("saved_listings").insert({ user_id: userId, listing_id: listingId } as any);
}
