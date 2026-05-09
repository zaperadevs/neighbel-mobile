import { useEffect, useState } from 'react';

import { supabase } from '@/src/integrations/supabase/client';

export interface AgentProfileData {
  id: string;
  full_name: string;
  avatar_url: string | null;
  bio: string | null;
  service_areas: string | null;
  brokerage: string | null;
  phone: string | null;
  license_status: string;
  years_of_experience: number | null;
}

export interface AgentListing {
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

export function useAgentProfile(
  agentUserId: string | undefined,
  options?: { includeAllStatuses?: boolean },
): {
  agent: AgentProfileData | null;
  listings: AgentListing[];
  isLoading: boolean;
  error: string | null;
} {
  const [agent, setAgent] = useState<AgentProfileData | null>(null);
  const [listings, setListings] = useState<AgentListing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchAgentProfile() {
      if (!agentUserId) {
        setError('No agent ID provided');
        setIsLoading(false);
        return;
      }

      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(agentUserId);
      if (!isUuid) {
        setError('Invalid agent ID format');
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);

        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select(
            'id, full_name, avatar_url, bio, service_areas, brokerage, phone, license_status, years_of_experience',
          )
          .eq('id', agentUserId)
          .eq('role', 'agent')
          .maybeSingle();

        if (profileError) {
          console.error('[useAgentProfile] Profile fetch error:', profileError);
          setError('Failed to load agent profile');
          setIsLoading(false);
          return;
        }

        if (!profileData) {
          setError('Agent not found');
          setIsLoading(false);
          return;
        }

        setAgent({
          id: profileData.id,
          full_name: profileData.full_name || 'Unknown Agent',
          avatar_url: profileData.avatar_url,
          bio: profileData.bio,
          service_areas: profileData.service_areas,
          brokerage: profileData.brokerage,
          phone: profileData.phone,
          license_status: profileData.license_status || 'unverified',
          years_of_experience: profileData.years_of_experience ?? null,
        });

        let listingsQuery = supabase
          .from('listings')
          .select(
            'id, address_line1, city, state, zip, price, beds, baths, sqft, description, property_type, status',
          )
          .eq('agent_user_id', agentUserId);

        if (!options?.includeAllStatuses) {
          listingsQuery = listingsQuery.in('status', ['active', 'sold']);
        }

        const { data: listingsData, error: listingsError } = await listingsQuery.order('created_at', {
          ascending: false,
        });

        if (listingsError) {
          console.error('[useAgentProfile] Listings fetch error:', listingsError);
          setListings([]);
        } else if (listingsData && listingsData.length > 0) {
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
        } else {
          setListings([]);
        }
      } catch (err) {
        console.error('[useAgentProfile] Unexpected error:', err);
        setError('Failed to load agent profile');
      } finally {
        setIsLoading(false);
      }
    }

    void fetchAgentProfile();
  }, [agentUserId, options?.includeAllStatuses]);

  return { agent, listings, isLoading, error };
}
