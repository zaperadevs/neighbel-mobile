import { useEffect, useState } from 'react';

import { supabase } from '@/src/integrations/supabase/client';
import { getListingPhotoPublicUrl } from '@/src/integrations/supabase/storage/listing-photo-url';

export type PublicListingRow = {
  id: string;
  address_line1: string;
  city: string;
  state: string;
  zip: string;
  price: number;
  beds: number;
  baths: number;
  sqft: number;
  description: string | null;
  property_type: string | null;
  status: string;
  agent_user_id: string | null;
  seller_user_id: string | null;
  owner_user_id: string;
  is_fsbo: boolean;
};

export function usePublicListing(listingId: string | undefined) {
  const [listing, setListing] = useState<PublicListingRow | null>(null);
  const [photos, setPhotos] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!listingId) {
      setListing(null);
      setPhotos([]);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setError(null);

    void (async () => {
      const { data: row, error: qErr } = await supabase.from('listings').select('*').eq('id', listingId).maybeSingle();
      if (cancelled) return;
      if (qErr || !row) {
        setError(qErr || new Error('Listing not found'));
        setListing(null);
        setPhotos([]);
        setIsLoading(false);
        return;
      }

      const { data: photoRows } = await supabase
        .from('listing_photos')
        .select('storage_path, sort_order')
        .eq('listing_id', listingId)
        .order('sort_order', { ascending: true });

      if (cancelled) return;

      const urls =
        photoRows?.map((p) => getListingPhotoPublicUrl(supabase, p.storage_path)).filter(Boolean) ?? [];

      setListing(row as PublicListingRow);
      setPhotos(urls);
      setIsLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [listingId]);

  return { listing, photos, isLoading, error };
}
