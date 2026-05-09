import { useCallback, useEffect, useState } from 'react';

import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/src/integrations/supabase/client';

export interface ActiveProposal {
  proposed_by: 'agent' | 'buyer';
  proposed_options: { start_at: string; end_at: string | null }[];
  created_at: string;
}

export interface TourRequest {
  id: string;
  listing_id: string;
  buyer_user_id: string;
  agent_user_id: string;
  requested_date: string;
  alternate_date: string | null;
  message: string | null;
  status: string;
  decided_at: string | null;
  created_at: string;
  pending_action: 'approve' | 'decline' | null;
  action_expires_at: string | null;
  action_token: string | null;
  requested_start_at: string | null;
  requester_tz: string | null;
  decision_reason: string | null;
  active_proposal: ActiveProposal | null;
  confirmed_start_at: string | null;
  confirmed_end_at: string | null;
  proposed_times: { start_at: string; end_at: string | null }[] | null;
  listing?: { id: string; address_line1: string; city: string; state: string; zip: string; price: number } | null;
  buyer_profile?: { id: string; full_name: string | null } | null;
  listing_photo_url?: string | null;
}

export function useTourRequests() {
  const { user } = useAuth();
  const [tourRequests, setTourRequests] = useState<TourRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchTourRequests = useCallback(async () => {
    if (!user) {
      setTourRequests([]);
      setIsLoading(false);
      return;
    }
    try {
      setIsLoading(true);
      const { data, error: fetchError } = await supabase
        .from('tour_requests')
        .select('*')
        .eq('agent_user_id', user.id)
        .order('created_at', { ascending: false });
      if (fetchError) throw fetchError;
      if (!data?.length) {
        setTourRequests([]);
        setError(null);
        setIsLoading(false);
        return;
      }
      const listingIds = [...new Set(data.map((t) => t.listing_id))];
      const { data: listings } = await supabase
        .from('listings')
        .select('id, address_line1, city, state, zip, price')
        .in('id', listingIds);
      const listingMap = new Map((listings || []).map((l) => [l.id, l]));
      const buyerIds = [...new Set(data.map((t) => t.buyer_user_id))];
      const { data: profiles } = await supabase.from('profiles').select('id, full_name').in('id', buyerIds);
      const profileMap = new Map((profiles || []).map((p) => [p.id, p]));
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
      let signedUrlMap = new Map<string, string>();
      if (photoPathsToSign.length) {
        const { data: signedData } = await supabase.storage.from('listing-photos').createSignedUrls(photoPathsToSign, 3600);
        if (signedData) {
          for (const item of signedData) {
            if (item.signedUrl && item.path) signedUrlMap.set(item.path, item.signedUrl);
          }
        }
      }
      setTourRequests(
        data.map((tour) => {
          const storagePath = firstPhotoPerListing.get(tour.listing_id);
          const photoUrl = storagePath ? signedUrlMap.get(storagePath) || null : null;
          return {
            id: tour.id,
            listing_id: tour.listing_id,
            buyer_user_id: tour.buyer_user_id,
            agent_user_id: tour.agent_user_id,
            requested_date: tour.requested_date,
            alternate_date: tour.alternate_date,
            message: tour.message,
            status: tour.status,
            decided_at: tour.decided_at,
            created_at: tour.created_at,
            pending_action: tour.pending_action as TourRequest['pending_action'],
            action_expires_at: tour.action_expires_at,
            action_token: tour.action_token,
            requested_start_at: tour.requested_start_at,
            requester_tz: tour.requester_tz,
            decision_reason: tour.decision_reason ?? null,
            active_proposal: (tour.active_proposal as ActiveProposal | null) ?? null,
            confirmed_start_at: tour.confirmed_start_at ?? null,
            confirmed_end_at: tour.confirmed_end_at ?? null,
            proposed_times: Array.isArray(tour.proposed_times)
              ? (tour.proposed_times as { start_at: string; end_at: string | null }[])
              : null,
            listing: listingMap.get(tour.listing_id) || null,
            buyer_profile: profileMap.get(tour.buyer_user_id) || null,
            listing_photo_url: photoUrl,
          };
        }),
      );
      setError(null);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err : new Error('Failed to fetch tour requests'));
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void fetchTourRequests();
  }, [fetchTourRequests]);

  const approveTour = useCallback(
    async (tourId: string, token: string, optionIndex?: number): Promise<{ success: boolean; error?: string }> => {
      if (!user) return { success: false, error: 'Not authenticated' };
      const expiresAt = new Date(Date.now() + 8000).toISOString();
      setTourRequests((prev) =>
        prev.map((tour) =>
          tour.id === tourId
            ? { ...tour, pending_action: 'approve', action_expires_at: expiresAt, action_token: token }
            : tour,
        ),
      );
      try {
        const updatePayload: Record<string, unknown> = {
          pending_action: 'approve',
          action_expires_at: expiresAt,
          action_token: token,
        };
        if (optionIndex != null) updatePayload.approved_option_index = optionIndex;
        const { error: updateError } = await supabase
          .from('tour_requests')
          .update(updatePayload)
          .eq('id', tourId)
          .eq('agent_user_id', user.id);
        if (updateError) throw updateError;
        return { success: true };
      } catch {
        await fetchTourRequests();
        return { success: false, error: 'Failed to approve tour.' };
      }
    },
    [user, fetchTourRequests],
  );

  const declineTour = useCallback(
    async (tourId: string, token: string): Promise<{ success: boolean; error?: string }> => {
      if (!user) return { success: false, error: 'Not authenticated' };
      const expiresAt = new Date(Date.now() + 8000).toISOString();
      setTourRequests((prev) =>
        prev.map((tour) =>
          tour.id === tourId
            ? { ...tour, pending_action: 'decline', action_expires_at: expiresAt, action_token: token }
            : tour,
        ),
      );
      try {
        const { error: updateError } = await supabase
          .from('tour_requests')
          .update({ pending_action: 'decline', action_expires_at: expiresAt, action_token: token })
          .eq('id', tourId)
          .eq('agent_user_id', user.id);
        if (updateError) throw updateError;
        return { success: true };
      } catch {
        await fetchTourRequests();
        return { success: false, error: 'Failed to decline tour.' };
      }
    },
    [user, fetchTourRequests],
  );

  const undoTourAction = useCallback(
    async (tourId: string): Promise<{ success: boolean; error?: string }> => {
      if (!user) return { success: false, error: 'Not authenticated' };
      setTourRequests((prev) =>
        prev.map((tour) =>
          tour.id === tourId
            ? { ...tour, pending_action: null, action_expires_at: null, action_token: null }
            : tour,
        ),
      );
      try {
        const { error: updateError } = await supabase
          .from('tour_requests')
          .update({ pending_action: null, action_expires_at: null, action_token: null })
          .eq('id', tourId)
          .eq('agent_user_id', user.id);
        if (updateError) throw updateError;
        return { success: true };
      } catch {
        await fetchTourRequests();
        return { success: false, error: 'Failed to undo.' };
      }
    },
    [user, fetchTourRequests],
  );

  const finalizeTour = useCallback(
    async (tourId: string, token: string): Promise<{ success: boolean; error?: string }> => {
      try {
        const { error: fnErr } = await supabase.functions.invoke('finalize-pending-actions', {
          body: { kind: 'tour', id: tourId, token },
        });
        if (fnErr) throw fnErr;
        await fetchTourRequests();
        return { success: true };
      } catch {
        return { success: false, error: 'Failed to finalize tour action.' };
      }
    },
    [fetchTourRequests],
  );

  const pendingTours = tourRequests.filter(
    (t) =>
      ((t.status === 'pending' || t.status === 'pending_agent') && !t.pending_action) ||
      (t.status === 'reschedule_proposed' && t.active_proposal?.proposed_by === 'buyer'),
  );
  const pendingSellerTours = tourRequests.filter((t) => t.status === 'pending_seller');
  const approvedTours = tourRequests.filter(
    (t) =>
      t.status === 'approved' ||
      ((t.status === 'pending' || t.status === 'pending_agent') && t.pending_action === 'approve'),
  );
  const declinedTours = tourRequests.filter((t) => t.status === 'declined');
  const rescheduleWaiting = tourRequests.filter(
    (t) => t.status === 'reschedule_proposed' && t.active_proposal?.proposed_by === 'agent',
  );

  return {
    tourRequests,
    pendingTours: [...pendingTours, ...rescheduleWaiting],
    pendingSellerTours,
    approvedTours,
    declinedTours,
    isLoading,
    error,
    approveTour,
    declineTour,
    undoTourAction,
    finalizeTour,
    refetch: fetchTourRequests,
  };
}
