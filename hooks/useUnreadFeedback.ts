import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/src/integrations/supabase/client';

export interface UnreadFeedbackEntry {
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

export function useUnreadFeedback() {
  const { user, profile } = useAuth();
  const queryClient = useQueryClient();
  const isSellerWithAgent = profile?.role === 'seller' && profile?.seller_type === 'listing_agent';

  const query = useQuery({
    queryKey: ['unread-feedback', user?.id],
    enabled: !!user?.id && isSellerWithAgent,
    queryFn: async (): Promise<UnreadFeedbackEntry[]> => {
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

      const { data: feedback } = await supabase.from('tour_feedback').select('*').in('tour_request_id', tourIds);

      if (!feedback || feedback.length === 0) return [];

      const feedbackIds = feedback.map((f) => f.id);
      const { data: reads } = await supabase
        .from('seller_feedback_reads')
        .select('feedback_id')
        .eq('user_id', user.id)
        .in('feedback_id', feedbackIds);

      const readSet = new Set((reads || []).map((r) => r.feedback_id));
      const unreadFeedback = feedback.filter((f) => !readSet.has(f.id));
      if (unreadFeedback.length === 0) return [];

      const buyerIds = [...new Set(unreadFeedback.map((f) => f.buyer_user_id))];
      const { data: profiles } = await supabase.from('profiles').select('id, full_name').in('id', buyerIds);

      const profileMap = new Map((profiles || []).map((p) => [p.id, p.full_name || 'Buyer']));
      const tourMap = new Map(tours.map((t) => [t.id, t.listing_id]));

      return unreadFeedback.map((f) => {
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
      .channel('unread-feedback-updates')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'tour_feedback' },
        () => {
          void queryClient.invalidateQueries({ queryKey: ['unread-feedback', user.id] });
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [user?.id, isSellerWithAgent, queryClient]);

  return query;
}

export function useMarkListingFeedbackRead() {
  const { user } = useAuth();
  const { data: unread = [] } = useUnreadFeedback();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (listingId: string) => {
      if (!user?.id) throw new Error('Not authenticated');

      const feedbackIds = unread.filter((f) => f.listing_id === listingId).map((f) => f.feedback_id);
      if (feedbackIds.length === 0) return;

      const rows = feedbackIds.map((fid) => ({ user_id: user.id, feedback_id: fid }));

      for (const row of rows) {
        const { error } = await supabase.from('seller_feedback_reads').insert(row);
        if (error && error.code !== '23505' && !error.message.toLowerCase().includes('duplicate')) {
          throw error;
        }
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['unread-feedback'] });
    },
  });
}
