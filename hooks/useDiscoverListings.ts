import { useEffect, useMemo, useState } from 'react';

import { supabase } from '@/src/integrations/supabase/client';
import { getListingPhotoPublicUrl } from '@/src/integrations/supabase/storage/listing-photo-url';
import { isValidHomeType } from '@/src/lib/listing-enums';

export interface DiscoverableListing {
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
  created_at: string;
  agent_user_id: string | null;
  owner_user_id: string;
  is_fsbo: boolean;
  multifamily_total_units: number | null;
  multifamily_sale_scope: string | null;
  multifamily_unit_label: string | null;
  agent: { id: string; full_name: string | null; avatar_url: string | null } | null;
  owner: { id: string; full_name: string | null; avatar_url: string | null } | null;
  photos: string[];
}

export interface DiscoverListingsOptions {
  searchQuery?: string;
  minPrice?: number | null;
  maxPrice?: number | null;
  minBeds?: number | null;
  minBaths?: number | null;
  homeTypes?: string[] | null;
  minSqft?: number | null;
  maxSqft?: number | null;
  singleStoryOnly?: boolean;
}

export function useDiscoverListings(searchQueryOrOptions: string | DiscoverListingsOptions = '') {
  const opts: DiscoverListingsOptions =
    typeof searchQueryOrOptions === 'string' ? { searchQuery: searchQueryOrOptions } : searchQueryOrOptions;

  const {
    searchQuery = '',
    minPrice = null,
    maxPrice = null,
    minBeds = null,
    minBaths = null,
    homeTypes = null,
    minSqft = null,
    maxSqft = null,
    singleStoryOnly = false,
  } = opts;

  const [listings, setListings] = useState<DiscoverableListing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const homeTypesKey = homeTypes ? homeTypes.slice().sort().join(',') : '';

  useEffect(() => {
    async function fetchListings() {
      try {
        setIsLoading(true);
        setError(null);

        let query = supabase.from('listings').select('*').eq('status', 'active').order('created_at', { ascending: false });

        if (minPrice !== null && minPrice >= 0) query = query.gte('price', minPrice);
        if (maxPrice !== null && maxPrice >= 0) query = query.lte('price', maxPrice);
        if (minBeds !== null && minBeds > 0) query = query.gte('beds', minBeds);
        if (minBaths !== null && minBaths > 0) query = query.gte('baths', minBaths);
        if (homeTypes && homeTypes.length > 0) query = query.in('property_type', homeTypes);
        if (minSqft !== null && minSqft > 0) query = query.gte('sqft', minSqft);
        if (maxSqft !== null && maxSqft > 0) query = query.lte('sqft', maxSqft);
        if (singleStoryOnly) query = query.eq('is_single_story', true);

        const { data: listingsData, error: listingsError } = await query;

        if (listingsError) throw listingsError;

        if (!listingsData || listingsData.length === 0) {
          setListings([]);
          setIsLoading(false);
          return;
        }

        const validListings = listingsData.filter((l) => {
          if (l.property_type && !isValidHomeType(l.property_type)) return false;
          return true;
        });

        const agentIds = [...new Set(validListings.map((l) => l.agent_user_id).filter((id): id is string => !!id))];
        const ownerIds = [
          ...new Set(
            validListings.filter((l) => l.is_fsbo || !l.agent_user_id).map((l) => l.owner_user_id).filter(Boolean),
          ),
        ];

        const agentMap = new Map<string, { id: string; full_name: string | null; avatar_url: string | null }>();
        if (agentIds.length > 0) {
          const { data: agents } = await supabase.from('profiles').select('id, full_name, avatar_url').in('id', agentIds);
          agents?.forEach((a) => agentMap.set(a.id, a));
        }

        const ownerMap = new Map<string, { id: string; full_name: string | null; avatar_url: string | null }>();
        if (ownerIds.length > 0) {
          const { data: owners } = await supabase.from('profiles').select('id, full_name, avatar_url').in('id', ownerIds);
          owners?.forEach((o) => ownerMap.set(o.id, o));
        }

        const listingIds = validListings.map((l) => l.id);
        const { data: photosData, error: photosError } = await supabase
          .from('listing_photos')
          .select('listing_id, storage_path, sort_order')
          .in('listing_id', listingIds)
          .order('sort_order', { ascending: true });

        const photosMap = new Map<string, string[]>();
        if (!photosError && photosData?.length) {
          photosData.forEach((photo) => {
            const publicUrl = getListingPhotoPublicUrl(supabase, photo.storage_path);
            if (publicUrl) {
              const existing = photosMap.get(photo.listing_id) || [];
              existing.push(publicUrl);
              photosMap.set(photo.listing_id, existing);
            }
          });
        }

        const discoverableListings: DiscoverableListing[] = validListings.map((listing) => ({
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
          created_at: listing.created_at,
          agent_user_id: listing.agent_user_id,
          owner_user_id: listing.owner_user_id,
          is_fsbo: listing.is_fsbo,
          multifamily_total_units: listing.multifamily_total_units ?? null,
          multifamily_sale_scope: listing.multifamily_sale_scope ?? null,
          multifamily_unit_label: listing.multifamily_unit_label ?? null,
          agent: listing.agent_user_id ? agentMap.get(listing.agent_user_id) || null : null,
          owner: listing.is_fsbo || !listing.agent_user_id ? ownerMap.get(listing.owner_user_id) || null : null,
          photos: photosMap.get(listing.id) || [],
        }));

        setListings(discoverableListings);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to fetch listings'));
      } finally {
        setIsLoading(false);
      }
    }

    void fetchListings();
  }, [minPrice, maxPrice, minBeds, minBaths, homeTypesKey, minSqft, maxSqft, singleStoryOnly]);

  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return listings;
    return listings.filter((listing) => {
      const standard =
        listing.address_line1.toLowerCase().includes(q) ||
        listing.city.toLowerCase().includes(q) ||
        (listing.description || '').toLowerCase().includes(q) ||
        listing.state.toLowerCase().includes(q) ||
        listing.zip.includes(q);
      if (standard) return true;
      if (listing.owner?.full_name?.toLowerCase().includes(q)) return true;
      return false;
    });
  }, [listings, searchQuery]);

  return { listings: filteredListings, isLoading, error };
}
