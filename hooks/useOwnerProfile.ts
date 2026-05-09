import { useEffect, useState } from 'react';

import { supabase } from '@/src/integrations/supabase/client';

export interface OwnerProfileData {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  service_areas: string | null;
}

export interface OwnerListing {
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
  photos: string[];
}

export function useOwnerProfile(
  ownerUserId: string | undefined,
  options?: { includeAllStatuses?: boolean },
): {
  owner: OwnerProfileData | null;
  listings: OwnerListing[];
  isLoading: boolean;
  notFound: boolean;
} {
  const [owner, setOwner] = useState<OwnerProfileData | null>(null);
  const [listings, setListings] = useState<OwnerListing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    async function fetchOwnerData() {
      if (!ownerUserId) {
        setNotFound(true);
        setIsLoading(false);
        return;
      }

      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(ownerUserId);
      if (!isUuid) {
        setNotFound(true);
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setNotFound(false);

        const { data: ownerData, error: ownerError } = await supabase
          .from('profiles')
          .select('id, full_name, avatar_url, bio, service_areas')
          .eq('id', ownerUserId)
          .eq('role', 'seller')
          .eq('seller_type', 'for_sale_by_owner')
          .maybeSingle();

        if (ownerError || !ownerData) {
          setNotFound(true);
          setIsLoading(false);
          return;
        }

        setOwner(ownerData);

        let listingsQuery = supabase
          .from('listings')
          .select(
            'id, address_line1, city, state, zip, price, beds, baths, sqft, description, property_type, status',
          )
          .eq('owner_user_id', ownerUserId)
          .eq('is_fsbo', true);

        if (!options?.includeAllStatuses) {
          listingsQuery = listingsQuery.in('status', ['active', 'sold']);
        }

        const { data: listingsData, error: listingsError } = await listingsQuery.order('created_at', {
          ascending: false,
        });

        if (listingsError || !listingsData || listingsData.length === 0) {
          setListings([]);
          setIsLoading(false);
          return;
        }

        const listingIds = listingsData.map((l) => l.id);
        const { data: photosData, error: photosError } = await supabase
          .from('listing_photos')
          .select('listing_id, storage_path, sort_order')
          .in('listing_id', listingIds)
          .order('sort_order', { ascending: true });

        const photosMap = new Map<string, string[]>();
        if (!photosError && photosData && photosData.length > 0) {
          const pathsToSign = photosData.map((p) => p.storage_path);
          const { data: signedData, error: signedError } = await supabase.storage
            .from('listing-photos')
            .createSignedUrls(pathsToSign, 60 * 60);

          if (!signedError && signedData) {
            const signedUrlMap = new Map<string, string>();
            signedData.forEach((item, index) => {
              if (item.signedUrl) {
                signedUrlMap.set(pathsToSign[index], item.signedUrl);
              }
            });

            photosData.forEach((photo) => {
              const signedUrl = signedUrlMap.get(photo.storage_path);
              if (signedUrl) {
                const existing = photosMap.get(photo.listing_id) || [];
                existing.push(signedUrl);
                photosMap.set(photo.listing_id, existing);
              }
            });
          }
        }

        setListings(
          listingsData.map((listing) => ({
            id: listing.id,
            address_line1: listing.address_line1,
            city: listing.city,
            state: listing.state,
            zip: listing.zip,
            price: listing.price,
            beds: listing.beds,
            baths: listing.baths,
            sqft: listing.sqft,
            description: listing.description,
            property_type: listing.property_type,
            status: listing.status,
            photos: photosMap.get(listing.id) || [],
          })),
        );
      } catch {
        setNotFound(true);
      } finally {
        setIsLoading(false);
      }
    }

    void fetchOwnerData();
  }, [ownerUserId, options?.includeAllStatuses]);

  return { owner, listings, isLoading, notFound };
}
