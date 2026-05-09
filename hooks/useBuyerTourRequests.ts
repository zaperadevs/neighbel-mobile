import { useCallback, useEffect, useState } from 'react';

import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/src/integrations/supabase/client';

export type BuyerTourRequestStatus =
  | 'pending'
  | 'approved'
  | 'declined'
  | 'reschedule_proposed'
  | 'withdrawn'
  | 'canceled';

export interface ActiveProposal {
  proposed_by: 'agent' | 'buyer';
  proposed_options: { start_at: string; end_at: string | null }[];
  created_at: string;
}

export interface BuyerTourRequest {
  id: string;
  listing_id: string;
  agent_user_id: string;
  status: string;
  requested_date: string;
  alternate_date: string | null;
  message: string | null;
  created_at: string;
  recipient_role: string | null;
  requested_start_at: string | null;
  requester_tz: string | null;
  decision_reason: string | null;
  active_proposal: ActiveProposal | null;
  confirmed_start_at: string | null;
  confirmed_end_at: string | null;
  proposed_times: { start_at: string; end_at: string | null }[] | null;
  listing?: {
    id: string;
    address_line1: string;
    city: string;
    state: string;
    zip: string;
    price: number;
  } | null;
  recipient_profile?: { id: string; full_name: string | null } | null;
  listing_photo_url?: string | null;
}

export function useBuyerTourRequests() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<BuyerTourRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchRequests = useCallback(async () => {
    if (!user) {
      setRequests([]);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const { data, error: fetchError } = await supabase
        .from('tour_requests')
        .select('*')
        .eq('buyer_user_id', user.id)
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      if (!data?.length) {
        setRequests([]);
        setError(null);
        setIsLoading(false);
        return;
      }

      const listingIds = [...new Set(data.map((t) => t.listing_id))];
      const { data: listings } = await supabase
        .from('listings')
        .select('id, address_line1, city, state, zip, price')
        .in('id', listingIds);
      const listingMap = new Map(listings?.map((l) => [l.id, l]) || []);

      const recipientIds = [...new Set(data.map((t) => t.agent_user_id))];
      const { data: profiles } = await supabase.from('profiles').select('id, full_name').in('id', recipientIds);
      const profileMap = new Map(profiles?.map((p) => [p.id, p]) || []);

      const { data: allPhotos } = await supabase
        .from('listing_photos')
        .select('listing_id, storage_path, sort_order')
        .in('listing_id', listingIds)
        .order('sort_order', { ascending: true });

      const firstPhotoPerListing = new Map<string, string>();
      if (allPhotos) {
        for (const photo of allPhotos) {
          if (!firstPhotoPerListing.has(photo.listing_id)) {
            firstPhotoPerListing.set(photo.listing_id, photo.storage_path);
          }
        }
      }

      const photoPathsToSign = [...firstPhotoPerListing.values()];
      const signedUrlMap = new Map<string, string>();
      if (photoPathsToSign.length > 0) {
        const { data: signedData } = await supabase.storage.from('listing-photos').createSignedUrls(photoPathsToSign, 3600);
        if (signedData) {
          for (const item of signedData) {
            if (item.signedUrl && item.path) signedUrlMap.set(item.path, item.signedUrl);
          }
        }
      }

      const transformed: BuyerTourRequest[] = data.map((tour: Record<string, unknown>) => {
        const listingId = tour.listing_id as string;
        const storagePath = firstPhotoPerListing.get(listingId);
        const photoUrl = storagePath ? signedUrlMap.get(storagePath) || null : null;
        return {
          id: tour.id as string,
          listing_id: listingId,
          agent_user_id: tour.agent_user_id as string,
          status: tour.status as string,
          requested_date: tour.requested_date as string,
          alternate_date: (tour.alternate_date as string | null) ?? null,
          message: (tour.message as string | null) ?? null,
          created_at: tour.created_at as string,
          recipient_role: (tour.recipient_role as string | null) ?? null,
          requested_start_at: (tour.requested_start_at as string | null) ?? null,
          requester_tz: (tour.requester_tz as string | null) ?? null,
          decision_reason: (tour.decision_reason as string | null) ?? null,
          active_proposal: (tour.active_proposal as ActiveProposal | null) ?? null,
          confirmed_start_at: (tour.confirmed_start_at as string | null) ?? null,
          confirmed_end_at: (tour.confirmed_end_at as string | null) ?? null,
          proposed_times: Array.isArray(tour.proposed_times)
            ? (tour.proposed_times as { start_at: string; end_at: string | null }[])
            : null,
          listing: listingMap.get(listingId) || null,
          recipient_profile: profileMap.get(tour.agent_user_id as string) || null,
          listing_photo_url: photoUrl,
        };
      });

      setRequests(transformed);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch tour requests'));
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void fetchRequests();
  }, [fetchRequests]);

  const pendingRequests = requests.filter(
    (r) =>
      r.status === 'pending' ||
      r.status === 'reschedule_proposed' ||
      r.status === 'pending_seller' ||
      r.status === 'pending_agent',
  );
  const approvedRequests = requests.filter((r) => r.status === 'approved');
  const declinedRequests = requests.filter((r) => r.status === 'declined');
  const terminalRequests = requests.filter((r) => r.status === 'withdrawn' || r.status === 'canceled');

  const withdrawTourRequest = useCallback(
    async (tourId: string): Promise<{ success: boolean; error?: string }> => {
      if (!user) return { success: false, error: 'Not authenticated' };
      setRequests((prev) => prev.map((r) => (r.id === tourId ? { ...r, status: 'withdrawn' } : r)));
      const { error: updateError } = await supabase
        .from('tour_requests')
        .update({
          status: 'withdrawn',
          withdrawn_at: new Date().toISOString(),
        } as never)
        .eq('id', tourId)
        .eq('buyer_user_id', user.id)
        .in('status', ['pending', 'withdrawn', 'pending_seller', 'pending_agent']);
      if (updateError) {
        await fetchRequests();
        return { success: false, error: 'Failed to withdraw request.' };
      }
      return { success: true };
    },
    [user, fetchRequests],
  );

  const cancelTourRequest = useCallback(
    async (tourId: string): Promise<{ success: boolean; error?: string }> => {
      if (!user) return { success: false, error: 'Not authenticated' };
      const { data: current } = await supabase
        .from('tour_requests')
        .select('status, confirmed_start_at, requested_start_at')
        .eq('id', tourId)
        .eq('buyer_user_id', user.id)
        .maybeSingle();
      if (!current) return { success: false, error: 'Request not found.' };
      if (current.status === 'canceled') return { success: true };
      if (current.status !== 'approved') return { success: false, error: 'Request is no longer active.' };
      const scheduledTime = current.confirmed_start_at || current.requested_start_at;
      if (scheduledTime && new Date(scheduledTime) <= new Date()) {
        return { success: false, error: 'Cannot cancel a tour that has already passed.' };
      }
      setRequests((prev) => prev.map((r) => (r.id === tourId ? { ...r, status: 'canceled' } : r)));
      const { error: updateError } = await supabase
        .from('tour_requests')
        .update({
          status: 'canceled',
          canceled_at: new Date().toISOString(),
        } as never)
        .eq('id', tourId)
        .eq('buyer_user_id', user.id)
        .eq('status', 'approved');
      if (updateError) {
        await fetchRequests();
        return { success: false, error: 'Failed to cancel tour.' };
      }
      return { success: true };
    },
    [user, fetchRequests],
  );

  return {
    requests,
    pendingRequests,
    approvedRequests,
    declinedRequests,
    terminalRequests,
    isLoading,
    error,
    refetch: fetchRequests,
    withdrawTourRequest,
    cancelTourRequest,
  };
}
