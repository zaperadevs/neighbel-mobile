import type { SupabaseClient } from "@supabase/supabase-js";

export function getListingPhotoPublicUrl(
  client: SupabaseClient,
  storagePath: string,
  placeholder = "/placeholder.svg",
): string {
  if (!storagePath) return placeholder;
  const { data } = client.storage.from("listing-photos").getPublicUrl(storagePath);
  return data?.publicUrl || placeholder;
}
