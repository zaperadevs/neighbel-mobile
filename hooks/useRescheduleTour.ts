import { useCallback, useState } from 'react';

import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/src/integrations/supabase/client';

export interface ProposedSlot {
  start_at: string;
  end_at: string | null;
}

function conflictMessage(result: unknown): string | null {
  if (result && typeof result === 'object' && 'has_conflict' in result && (result as { has_conflict?: boolean }).has_conflict) {
    return (result as { message?: string }).message || 'Scheduling conflict detected.';
  }
  return null;
}

export function useRescheduleTour() {
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const proposeAlternateTimes = useCallback(
    async (tourId: string, slots: ProposedSlot[]): Promise<{ success: boolean; error?: string }> => {
      if (!user) return { success: false, error: 'Not authenticated' };
      setIsSubmitting(true);
      try {
        const proposal = {
          proposed_by: 'agent' as const,
          proposed_options: slots,
          created_at: new Date().toISOString(),
        };

        const { error } = await supabase
          .from('tour_requests')
          .update({
            status: 'reschedule_proposed',
            decision_reason: 'unavailable',
            active_proposal: proposal,
            updated_at: new Date().toISOString(),
          } as never)
          .eq('id', tourId)
          .eq('agent_user_id', user.id);

        if (error) throw error;

        try {
          await supabase.functions.invoke('send-reschedule-proposal-email', {
            body: { tourRequestId: tourId },
          });
        } catch (emailErr) {
          console.error('Failed to send reschedule email:', emailErr);
        }

        return { success: true };
      } catch (err) {
        console.error('Error proposing alternate times:', err);
        return { success: false, error: 'Failed to send suggested times' };
      } finally {
        setIsSubmitting(false);
      }
    },
    [user],
  );

  const buyerSelectSlot = useCallback(
    async (tourId: string, slot: ProposedSlot): Promise<{ success: boolean; error?: string }> => {
      if (!user) return { success: false, error: 'Not authenticated' };
      setIsSubmitting(true);
      try {
        const proposal = {
          proposed_by: 'buyer' as const,
          proposed_options: [slot],
          created_at: new Date().toISOString(),
        };

        const { error } = await supabase
          .from('tour_requests')
          .update({
            active_proposal: proposal,
            updated_at: new Date().toISOString(),
          } as never)
          .eq('id', tourId)
          .eq('buyer_user_id', user.id);

        if (error) throw error;
        return { success: true };
      } catch (err) {
        console.error('Error selecting slot:', err);
        return { success: false, error: 'Failed to request time' };
      } finally {
        setIsSubmitting(false);
      }
    },
    [user],
  );

  const buyerAcceptSlot = useCallback(
    async (tourId: string, slot: ProposedSlot): Promise<{ success: boolean; error?: string }> => {
      if (!user) return { success: false, error: 'Not authenticated' };
      setIsSubmitting(true);
      try {
        const { data: conflictResult } = await supabase.rpc('check_tour_conflicts', {
          p_tour_id: tourId,
          p_confirmed_start_at: slot.start_at,
          p_confirmed_end_at: slot.end_at ?? undefined,
        });
        const cmsg = conflictMessage(conflictResult);
        if (cmsg) return { success: false, error: cmsg };

        const { error } = await supabase
          .from('tour_requests')
          .update({
            status: 'approved',
            confirmed_start_at: slot.start_at,
            confirmed_end_at: slot.end_at,
            active_proposal: null,
            decided_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          } as never)
          .eq('id', tourId)
          .eq('buyer_user_id', user.id);

        if (error) throw error;

        try {
          await supabase.rpc('expire_buyer_overlapping_requests', {
            p_confirmed_tour_id: tourId,
          });
        } catch (expireErr) {
          console.error('Failed to expire overlapping requests:', expireErr);
        }

        try {
          await supabase.functions.invoke('send-tour-approval-email', {
            body: { tourRequestId: tourId },
          });
        } catch (emailErr) {
          console.error('Failed to send approval email:', emailErr);
        }

        return { success: true };
      } catch (err) {
        console.error('Error accepting slot:', err);
        return { success: false, error: 'Failed to accept time' };
      } finally {
        setIsSubmitting(false);
      }
    },
    [user],
  );

  const buyerDeclineTour = useCallback(
    async (tourId: string): Promise<{ success: boolean; error?: string }> => {
      if (!user) return { success: false, error: 'Not authenticated' };
      setIsSubmitting(true);
      try {
        const { error } = await supabase
          .from('tour_requests')
          .update({
            status: 'declined',
            active_proposal: null,
            decided_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          } as never)
          .eq('id', tourId)
          .eq('buyer_user_id', user.id);

        if (error) throw error;
        return { success: true };
      } catch (err) {
        console.error('Error declining tour:', err);
        return { success: false, error: 'Failed to decline tour' };
      } finally {
        setIsSubmitting(false);
      }
    },
    [user],
  );

  const buyerRemoveSlot = useCallback(
    async (tourId: string, remainingSlots: ProposedSlot[]): Promise<{ success: boolean; error?: string }> => {
      if (!user) return { success: false, error: 'Not authenticated' };
      setIsSubmitting(true);
      try {
        const proposal = {
          proposed_by: 'agent' as const,
          proposed_options: remainingSlots,
          created_at: new Date().toISOString(),
        };

        const { error } = await supabase
          .from('tour_requests')
          .update({
            active_proposal: proposal,
            updated_at: new Date().toISOString(),
          } as never)
          .eq('id', tourId)
          .eq('buyer_user_id', user.id);

        if (error) throw error;
        return { success: true };
      } catch (err) {
        console.error('Error removing slot:', err);
        return { success: false, error: 'Failed to update' };
      } finally {
        setIsSubmitting(false);
      }
    },
    [user],
  );

  const buyerProposeTime = useCallback(
    async (tourId: string, slot: ProposedSlot): Promise<{ success: boolean; error?: string }> => {
      if (!user) return { success: false, error: 'Not authenticated' };
      setIsSubmitting(true);
      try {
        const proposal = {
          proposed_by: 'buyer' as const,
          proposed_options: [slot],
          created_at: new Date().toISOString(),
        };

        const { error } = await supabase
          .from('tour_requests')
          .update({
            active_proposal: proposal,
            updated_at: new Date().toISOString(),
          } as never)
          .eq('id', tourId)
          .eq('buyer_user_id', user.id);

        if (error) throw error;
        return { success: true };
      } catch (err) {
        console.error('Error proposing time:', err);
        return { success: false, error: 'Failed to propose time' };
      } finally {
        setIsSubmitting(false);
      }
    },
    [user],
  );

  const acceptProposedTime = useCallback(
    async (tourId: string, slot: ProposedSlot): Promise<{ success: boolean; error?: string }> => {
      if (!user) return { success: false, error: 'Not authenticated' };
      setIsSubmitting(true);
      try {
        const { data: conflictResult } = await supabase.rpc('check_tour_conflicts', {
          p_tour_id: tourId,
          p_confirmed_start_at: slot.start_at,
          p_confirmed_end_at: slot.end_at ?? undefined,
        });
        const cmsg = conflictMessage(conflictResult);
        if (cmsg) return { success: false, error: cmsg };

        const { error } = await supabase
          .from('tour_requests')
          .update({
            status: 'approved',
            confirmed_start_at: slot.start_at,
            confirmed_end_at: slot.end_at,
            active_proposal: null,
            decided_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          } as never)
          .eq('id', tourId)
          .eq('agent_user_id', user.id);

        if (error) throw error;

        try {
          await supabase.rpc('expire_buyer_overlapping_requests', {
            p_confirmed_tour_id: tourId,
          });
        } catch (expireErr) {
          console.error('Failed to expire overlapping requests:', expireErr);
        }

        try {
          await supabase.functions.invoke('send-tour-approval-email', {
            body: { tourRequestId: tourId },
          });
        } catch (emailErr) {
          console.error('Failed to send approval email:', emailErr);
        }

        return { success: true };
      } catch (err) {
        console.error('Error accepting proposed time:', err);
        return { success: false, error: 'Failed to accept time' };
      } finally {
        setIsSubmitting(false);
      }
    },
    [user],
  );

  return {
    proposeAlternateTimes,
    buyerSelectSlot,
    buyerAcceptSlot,
    buyerDeclineTour,
    buyerRemoveSlot,
    buyerProposeTime,
    acceptProposedTime,
    isSubmitting,
  };
}
