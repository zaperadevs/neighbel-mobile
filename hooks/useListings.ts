import { useCallback, useEffect, useState } from 'react';

import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/src/integrations/supabase/client';

export interface SellerProfile {
  id: string;
  full_name: string | null;
  phone: string | null;
}

export interface AgentProfile {
  id: string;
  full_name: string | null;
  phone: string | null;
  brokerage: string | null;
}

export interface Listing {
  id: string;
  owner_user_id: string;
  agent_user_id: string | null;
  seller_user_id: string | null;
  is_fsbo: boolean;
  address_line1: string;
  city: string;
  state: string;
  zip: string;
  price: number;
  property_type: string | null;
  beds: number;
  baths: number;
  sqft: number;
  description: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  photos?: ListingPhoto[];
  seller_profile?: SellerProfile | null;
  agent_profile?: AgentProfile | null;
}

export interface ListingPhoto {
  id: string;
  listing_id: string;
  storage_path: string;
  sort_order: number;
  signedUrl?: string;
}

export function useMyListings() {
  const { user, profile } = useAuth();
  const [listings, setListings] = useState<Listing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchListings = useCallback(async () => {
    if (!user || !profile) {
      setListings([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      let query = supabase.from('listings').select('*');

      if (profile.role === 'agent') {
        query = query.or(`owner_user_id.eq.${user.id},agent_user_id.eq.${user.id}`);
      } else if (profile.role === 'seller') {
        if (profile.seller_type === 'for_sale_by_owner') {
          query = query.eq('owner_user_id', user.id).eq('is_fsbo', true);
        } else {
          query = query.eq('seller_user_id', user.id);
        }
      } else {
        setListings([]);
        setIsLoading(false);
        return;
      }

      const { data: listingsData, error: listingsError } = await query.order('created_at', { ascending: false });

      if (listingsError) throw listingsError;

      if (!listingsData?.length) {
        setListings([]);
        setIsLoading(false);
        return;
      }

      const listingIds = listingsData.map((l) => l.id);
      const { data: photosData, error: photosError } = await supabase
        .from('listing_photos')
        .select('*')
        .in('listing_id', listingIds)
        .order('sort_order');

      if (photosError) console.error('Error fetching photos:', photosError);

      const sellerUserIds = listingsData.map((l) => l.seller_user_id).filter((id): id is string => !!id);
      let sellerProfilesMap: Record<string, SellerProfile> = {};
      if (sellerUserIds.length > 0) {
        const { data: sellerProfiles, error: profilesError } = await supabase
          .from('profiles')
          .select('id, full_name, phone')
          .in('id', sellerUserIds);
        if (!profilesError && sellerProfiles) {
          sellerProfilesMap = sellerProfiles.reduce(
            (acc, p) => {
              acc[p.id] = p;
              return acc;
            },
            {} as Record<string, SellerProfile>,
          );
        }
      }

      const agentUserIds = listingsData.map((l) => l.agent_user_id).filter((id): id is string => !!id);
      let agentProfilesMap: Record<string, AgentProfile> = {};
      if (agentUserIds.length > 0) {
        const { data: agentProfiles, error: agentProfilesError } = await supabase
          .from('profiles')
          .select('id, full_name, phone, brokerage')
          .in('id', agentUserIds);
        if (!agentProfilesError && agentProfiles) {
          agentProfilesMap = agentProfiles.reduce(
            (acc, p) => {
              acc[p.id] = p;
              return acc;
            },
            {} as Record<string, AgentProfile>,
          );
        }
      }

      const photosWithUrls: ListingPhoto[] = [];
      if (photosData) {
        for (const photo of photosData) {
          const { data } = await supabase.storage.from('listing-photos').createSignedUrl(photo.storage_path, 3600);
          photosWithUrls.push({
            ...photo,
            signedUrl: data?.signedUrl,
          });
        }
      }

      const listingsWithData = listingsData.map((listing) => ({
        ...listing,
        photos: photosWithUrls.filter((p) => p.listing_id === listing.id),
        seller_profile: listing.seller_user_id ? sellerProfilesMap[listing.seller_user_id] || null : null,
        agent_profile: listing.agent_user_id ? agentProfilesMap[listing.agent_user_id] || null : null,
      }));

      setListings(listingsWithData as Listing[]);
    } catch (err) {
      console.error('Error fetching listings:', err);
      setError('Failed to load listings');
    } finally {
      setIsLoading(false);
    }
  }, [user, profile]);

  useEffect(() => {
    void fetchListings();
  }, [fetchListings]);

  return { listings, isLoading, error, refetch: fetchListings };
}

export function formatListingPrice(price: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(price);
}
