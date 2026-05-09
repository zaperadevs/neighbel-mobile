import { useCallback } from 'react';

import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import type { PublicListingRow } from '@/hooks/usePublicListing';
import { supabase } from '@/src/integrations/supabase/client';
import { buildLocalDateTimeISO, getRequesterTimezone, isDateTimeInPast } from '@/src/lib/tour-date-utils';

export function useSubmitTourRequest() {
  const { user, profile } = useAuth();
  const { toast } = useToast();

  return useCallback(
    async (
      listing: PublicListingRow,
      selectedAgentUserId: string | null,
      data: { proposedTimes: { date: string; time: string }[]; message?: string },
    ) => {
      if (!listing || !user) throw new Error('Missing listing or user');

      for (const slot of data.proposedTimes) {
        if (isDateTimeInPast(slot.date, slot.time)) throw new Error('PAST_DATETIME');
      }

      const recipientUserId = selectedAgentUserId || listing.agent_user_id || listing.owner_user_id;
      const recipientRole = listing.is_fsbo || !listing.agent_user_id ? 'seller' : 'agent';
      const hasLinkedSeller = !listing.is_fsbo && !!listing.agent_user_id && !!listing.seller_user_id;
      const initialStatus = hasLinkedSeller ? 'pending_seller' : 'pending';
      const { tz: requesterTz, offsetMinutes: requesterTzOffsetMinutes } = getRequesterTimezone();

      const proposedTimes = data.proposedTimes.map((slot) => ({
        start_at: buildLocalDateTimeISO(slot.date, slot.time),
        end_at: null as string | null,
      }));

      const primarySlot = data.proposedTimes[0];
      const requestedStartAt = buildLocalDateTimeISO(primarySlot.date, primarySlot.time);
      const requestedTimestamp = `${primarySlot.date}T${primarySlot.time}:00`;

      const { data: existingRequests } = await supabase
        .from('tour_requests')
        .select('id, proposed_times')
        .eq('buyer_user_id', user.id)
        .eq('listing_id', listing.id)
        .in('status', ['pending', 'reschedule_proposed', 'pending_seller', 'pending_agent']);

      if (existingRequests && existingRequests.length > 0) {
        const existing = existingRequests[0] as { id: string; proposed_times: unknown };
        const existingTimes = (existing.proposed_times as { start_at: string; end_at: string | null }[]) || [];
        const existingStartAts = new Set(existingTimes.map((t) => t.start_at));
        const newTimes = proposedTimes.filter((t) => !existingStartAts.has(t.start_at));
        const mergedTimes = [...existingTimes, ...newTimes];

        const { error: updateError } = await supabase
          .from('tour_requests')
          .update({
            proposed_times: mergedTimes as never,
            requested_start_at: requestedStartAt,
            requested_date: requestedTimestamp,
            message: data.message || null,
          })
          .eq('id', existing.id);

        if (updateError) throw updateError;
      } else {
        const { data: insertedTour, error: insertError } = await supabase
          .from('tour_requests')
          .insert({
            listing_id: listing.id,
            buyer_user_id: user.id,
            agent_user_id: recipientUserId,
            requested_date: requestedTimestamp,
            message: data.message || null,
            status: initialStatus,
            recipient_role: recipientRole,
            requested_start_at: requestedStartAt,
            requester_tz: requesterTz,
            requester_tz_offset_minutes: requesterTzOffsetMinutes,
            proposed_times: proposedTimes as never,
          } as never)
          .select('id')
          .single();

        if (insertError) throw insertError;

        const notifyUserId = hasLinkedSeller ? listing.seller_user_id! : recipientUserId;
        const notifyRole = hasLinkedSeller ? 'seller' : recipientRole;
        const buyerName = profile?.full_name || 'A buyer';
        const listingAddress = `${listing.address_line1}, ${listing.city}, ${listing.state} ${listing.zip}`;

        void supabase.functions
          .invoke('send-tour-request-email', {
            body: {
              recipientUserId: notifyUserId,
              recipientRole: notifyRole,
              buyerName,
              listingAddress,
              requestedStartAt,
              requesterTz,
              proposedTimes,
              tourRequestId: insertedTour?.id || 'unknown',
              isFsbo: listing.is_fsbo,
            },
          })
          .catch(() => {});
      }

      const responderLabel = listing.is_fsbo ? 'owner' : 'agent';
      toast({
        title: 'Tour request submitted',
        description: `You'll be notified when the ${responderLabel} responds.`,
      });
    },
    [user, profile, toast],
  );
}
