import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/src/integrations/supabase/client';

export interface SellerShowingRequestAll {
  id: string;
  listing_id: string;
  buyer_user_id: string;
  agent_user_id: string;
  requested_date: string;
  alternate_date: string | null;
  message: string | null;
  status: string;
  created_at: string;
  decided_at: string | null;
  buyer_name: string | null;
  proposed_times: { start_at: string; end_at: string | null }[] | null;
  requester_tz: string | null;
  confirmed_start_at: string | null;
  approved_option_index: number | null;
  seller_decided_at: string | null;
  listing_address: string;
  listing_city: string;
  listing_price: number;
  listing_is_fsbo: boolean;
}

export function useSellerAllShowings() {
  const { user, profile } = useAuth();
  const isFsbo = profile?.role === 'seller' && profile?.seller_type === 'for_sale_by_owner';

  return useQuery({
    queryKey: ['seller-all-showings', user?.id],
    queryFn: async (): Promise<SellerShowingRequestAll[]> => {
      if (!user?.id) return [];

      let listingsQuery = supabase
        .from('listings')
        .select('id, address_line1, city, state, zip, price, is_fsbo, seller_user_id, owner_user_id');

      if (isFsbo) {
        listingsQuery = listingsQuery.eq('owner_user_id', user.id).eq('is_fsbo', true);
      } else {
        listingsQuery = listingsQuery.eq('seller_user_id', user.id);
      }

      const { data: listings, error: listingsError } = await listingsQuery;
      if (listingsError || !listings || listings.length === 0) return [];

      const listingIds = listings.map((l) => l.id);
      const listingMap = new Map(listings.map((l) => [l.id, l]));

      const { data: requests, error } = await supabase
        .from('tour_requests')
        .select('*')
        .in('listing_id', listingIds)
        .order('created_at', { ascending: false });

      if (error || !requests || requests.length === 0) return [];

      const buyerIds = [...new Set(requests.map((r) => r.buyer_user_id))];
      const { data: profiles } = await supabase.from('profiles').select('id, full_name').in('id', buyerIds);

      const profileMap = new Map((profiles || []).map((p) => [p.id, p.full_name]));

      return requests.map((req) => {
        const listing = listingMap.get(req.listing_id);
        const row = req as Record<string, unknown>;
        return {
          id: req.id,
          listing_id: req.listing_id,
          buyer_user_id: req.buyer_user_id,
          agent_user_id: req.agent_user_id,
          requested_date: req.requested_date,
          alternate_date: req.alternate_date,
          message: req.message,
          status: req.status,
          created_at: req.created_at,
          decided_at: req.decided_at,
          buyer_name: profileMap.get(req.buyer_user_id) || 'Buyer',
          proposed_times: Array.isArray(req.proposed_times)
            ? (req.proposed_times as { start_at: string; end_at: string | null }[])
            : null,
          requester_tz: (row.requester_tz as string | null) ?? null,
          confirmed_start_at: (row.confirmed_start_at as string | null) ?? null,
          approved_option_index: (row.approved_option_index as number | null) ?? null,
          seller_decided_at: (row.seller_decided_at as string | null) ?? null,
          listing_address: listing
            ? `${listing.address_line1}, ${listing.city}, ${listing.state} ${listing.zip}`
            : 'Unknown',
          listing_city: listing?.city || '',
          listing_price: listing?.price || 0,
          listing_is_fsbo: listing?.is_fsbo || false,
        };
      });
    },
    enabled: !!user?.id && profile?.role === 'seller',
  });
}

export function useSellerAllShowingActions() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const sellerApprove = useMutation({
    mutationFn: async (tourId: string) => {
      if (!user) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('tour_requests')
        .update({
          status: 'pending_agent',
          seller_decided_at: new Date().toISOString(),
        } as never)
        .eq('id', tourId);

      if (error) throw error;

      const { data: tour } = await supabase
        .from('tour_requests')
        .select('agent_user_id, listing_id, buyer_user_id, requested_start_at, requester_tz, proposed_times')
        .eq('id', tourId)
        .single();

      if (tour) {
        const { data: listing } = await supabase
          .from('listings')
          .select('address_line1, city')
          .eq('id', tour.listing_id)
          .single();

        const { data: buyerProfile } = await supabase
          .from('profiles')
          .select('full_name')
          .eq('id', tour.buyer_user_id)
          .single();

        const listingAddress = listing ? `${listing.address_line1}, ${listing.city}` : 'the property';
        const buyerName = buyerProfile?.full_name || 'A buyer';

        void supabase.functions
          .invoke('send-tour-request-email', {
            body: {
              recipientUserId: tour.agent_user_id,
              recipientRole: 'agent',
              buyerName: `${buyerName} (seller approved)`,
              listingAddress,
              requestedStartAt: tour.requested_start_at,
              requesterTz: tour.requester_tz,
              proposedTimes: Array.isArray(tour.proposed_times) ? tour.proposed_times : null,
              tourRequestId: tourId,
              isFsbo: false,
            },
          })
          .catch((err) => console.warn('Agent notification email failed:', err));
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['seller-all-showings'] });
      void queryClient.invalidateQueries({ queryKey: ['seller-pending-count'] });
    },
  });

  const sellerDecline = useMutation({
    mutationFn: async (tourId: string) => {
      if (!user) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('tour_requests')
        .update({
          status: 'declined',
          seller_decided_at: new Date().toISOString(),
          decided_at: new Date().toISOString(),
        } as never)
        .eq('id', tourId);

      if (error) throw error;

      const { data: tour } = await supabase
        .from('tour_requests')
        .select('buyer_user_id, listing_id')
        .eq('id', tourId)
        .single();

      if (tour) {
        const { data: listing } = await supabase
          .from('listings')
          .select('address_line1, city')
          .eq('id', tour.listing_id)
          .single();

        const listingAddress = listing ? `${listing.address_line1}, ${listing.city}` : 'the property';

        await supabase.from('notifications').insert({
          user_id: tour.buyer_user_id,
          type: 'tour_declined',
          title: 'Tour declined',
          body: `Your tour request for ${listingAddress} was declined.`,
          link_url: '/my-requests',
        });
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['seller-all-showings'] });
      void queryClient.invalidateQueries({ queryKey: ['seller-pending-count'] });
    },
  });

  const fsboApprove = useMutation({
    mutationFn: async ({ tourId, optionIndex }: { tourId: string; optionIndex?: number }) => {
      if (!user) throw new Error('Not authenticated');

      const { data: tourData } = await supabase
        .from('tour_requests')
        .select('proposed_times, requested_start_at')
        .eq('id', tourId)
        .single();

      let confirmedStartAt: string | null = null;
      const proposedTimes = Array.isArray(tourData?.proposed_times)
        ? (tourData.proposed_times as { start_at: string }[])
        : null;
      if (optionIndex != null && proposedTimes && proposedTimes[optionIndex - 1]) {
        confirmedStartAt = proposedTimes[optionIndex - 1].start_at || null;
      } else if (proposedTimes && proposedTimes.length > 0) {
        confirmedStartAt = proposedTimes[0].start_at || null;
      } else {
        confirmedStartAt = tourData?.requested_start_at || null;
      }

      if (confirmedStartAt) {
        const { data: conflictResult } = await supabase.rpc('check_tour_conflicts', {
          p_tour_id: tourId,
          p_confirmed_start_at: confirmedStartAt,
        });
        if (
          conflictResult &&
          typeof conflictResult === 'object' &&
          'has_conflict' in conflictResult &&
          (conflictResult as { has_conflict?: boolean }).has_conflict
        ) {
          throw new Error(
            (conflictResult as { message?: string }).message ||
              'Scheduling conflict detected. The selected time is no longer available.',
          );
        }
      }

      const updatePayload: Record<string, unknown> = {
        status: 'approved',
        decided_at: new Date().toISOString(),
        confirmed_start_at: confirmedStartAt,
      };
      if (optionIndex != null) {
        updatePayload.approved_option_index = optionIndex;
      }

      const { error } = await supabase.from('tour_requests').update(updatePayload as never).eq('id', tourId);

      if (error) throw error;

      try {
        await supabase.rpc('expire_buyer_overlapping_requests', {
          p_confirmed_tour_id: tourId,
        });
      } catch (expireErr) {
        console.error('Failed to expire overlapping requests:', expireErr);
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['seller-all-showings'] });
      void queryClient.invalidateQueries({ queryKey: ['seller-pending-count'] });
    },
  });

  const fsboDecline = useMutation({
    mutationFn: async (tourId: string) => {
      if (!user) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('tour_requests')
        .update({
          status: 'declined',
          decided_at: new Date().toISOString(),
        } as never)
        .eq('id', tourId);

      if (error) throw error;

      const { data: tour } = await supabase
        .from('tour_requests')
        .select('buyer_user_id, listing_id')
        .eq('id', tourId)
        .single();

      if (tour) {
        const { data: listing } = await supabase
          .from('listings')
          .select('address_line1, city')
          .eq('id', tour.listing_id)
          .single();

        const listingAddress = listing ? `${listing.address_line1}, ${listing.city}` : 'the property';

        await supabase.from('notifications').insert({
          user_id: tour.buyer_user_id,
          type: 'tour_declined',
          title: 'Tour declined',
          body: `Your tour request for ${listingAddress} was declined.`,
          link_url: '/my-requests',
        });
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['seller-all-showings'] });
      void queryClient.invalidateQueries({ queryKey: ['seller-pending-count'] });
    },
  });

  return { sellerApprove, sellerDecline, fsboApprove, fsboDecline };
}

export function useSellerPendingCount() {
  const { user, profile } = useAuth();
  const isFsbo = profile?.role === 'seller' && profile?.seller_type === 'for_sale_by_owner';

  return useQuery({
    queryKey: ['seller-pending-count', user?.id],
    queryFn: async (): Promise<number> => {
      if (!user?.id) return 0;

      let listingsQuery = supabase.from('listings').select('id');

      if (isFsbo) {
        listingsQuery = listingsQuery.eq('owner_user_id', user.id).eq('is_fsbo', true);
      } else {
        listingsQuery = listingsQuery.eq('seller_user_id', user.id);
      }

      const { data: listings } = await listingsQuery;
      if (!listings || listings.length === 0) return 0;

      const listingIds = listings.map((l) => l.id);
      const targetStatus = isFsbo ? 'pending' : 'pending_seller';

      const { count, error } = await supabase
        .from('tour_requests')
        .select('id', { count: 'exact', head: true })
        .in('listing_id', listingIds)
        .eq('status', targetStatus);

      if (error) return 0;
      return count || 0;
    },
    enabled: !!user?.id && profile?.role === 'seller',
    refetchInterval: 30000,
  });
}
