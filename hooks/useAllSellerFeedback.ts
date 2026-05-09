import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/src/integrations/supabase/client';

export interface AllSellerFeedbackEntry {
  feedback_id: string;
  tour_request_id: string;
  listing_id: string;
  listing_address: string;
  listing_price: number;
  buyer_name: string;
  feeling: string;
  notes: string | null;
  created_at: string;
}

export function useAllSellerFeedback() {
  const { user, profile } = useAuth();
  const queryClient = useQueryClient();
  const isSellerWithAgent = profile?.role === 'seller' && profile?.seller_type === 'listing_agent';

  const query = useQuery({
    queryKey: ['all-seller-feedback', user?.id],
    enabled: !!user?.id && isSellerWithAgent,
    queryFn: async (): Promise<AllSellerFeedbackEntry[]> => {
      if (!user?.id) return [];

      const { data: listings } = await supabase
        .from('listings')
        .select('id, address_line1, city, state, zip, price')
        .eq('seller_user_id', user.id);

      if (!listings || listings.length === 0) return [];

      const listingIds = listings.map((l) => l.id);
      const listingMap = new Map(listings.map((l) => [l.id, l]));

      const { data: tours } = await supabase
        .from('tour_requests')
        .select('id, listing_id, buyer_user_id')
        .in('listing_id', listingIds)
        .eq('status', 'approved');

      if (!tours || tours.length === 0) return [];

      const tourIds = tours.map((t) => t.id);

      const { data: feedback } = await supabase
        .from('tour_feedback')
        .select('*')
        .in('tour_request_id', tourIds)
        .order('created_at', { ascending: false });

      if (!feedback || feedback.length === 0) return [];

      const buyerIds = [...new Set(feedback.map((f) => f.buyer_user_id))];
      const { data: profiles } = await supabase.from('profiles').select('id, full_name').in('id', buyerIds);

      const profileMap = new Map((profiles || []).map((p) => [p.id, p.full_name || 'Buyer']));
      const tourMap = new Map(tours.map((t) => [t.id, t.listing_id]));

      return feedback.map((f) => {
        const listingId = tourMap.get(f.tour_request_id) || '';
        const listing = listingMap.get(listingId);
        return {
          feedback_id: f.id,
          tour_request_id: f.tour_request_id,
          listing_id: listingId,
          listing_address: listing
            ? `${listing.address_line1}, ${listing.city}, ${listing.state} ${listing.zip}`
            : 'Unknown',
          listing_price: listing?.price || 0,
          buyer_name: profileMap.get(f.buyer_user_id) || 'Buyer',
          feeling: f.feeling,
          notes: f.notes,
          created_at: f.created_at,
        };
      });
    },
  });

  useEffect(() => {
    if (!user?.id || !isSellerWithAgent) return;

    const channel = supabase
      .channel('all-seller-feedback-updates')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'tour_feedback' },
        () => {
          void queryClient.invalidateQueries({ queryKey: ['all-seller-feedback', user.id] });
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [user?.id, isSellerWithAgent, queryClient]);

  return query;
}
