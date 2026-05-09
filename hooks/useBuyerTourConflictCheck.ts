import { useCallback, useState } from 'react';

import { useAuth } from '@/contexts/AuthContext';
import { buildLocalDateTimeISO } from '@/src/lib/tour-date-utils';
import { supabase } from '@/src/integrations/supabase/client';

export type ConflictWarning = {
  slotIndex: number;
  message: string;
  suggestions: string[];
};

export function useBuyerTourConflictCheck() {
  const { user } = useAuth();
  const [warnings, setWarnings] = useState<ConflictWarning[]>([]);
  const [isChecking, setIsChecking] = useState(false);

  const checkSlotConflict = useCallback(
    async (slotIndex: number, date: string, time: string): Promise<ConflictWarning | null> => {
      if (!user || !date || !time) return null;

      try {
        const startAt = buildLocalDateTimeISO(date, time);
        const { data: result } = await supabase.rpc('check_buyer_tour_conflict' as never, {
          p_start_at: startAt,
        } as never);

        const row = result as { has_conflict?: boolean; conflict_end?: string } | null;
        if (row && row.has_conflict) {
          const conflictEnd = row.conflict_end ? new Date(row.conflict_end) : new Date(new Date(startAt).getTime() + 60 * 60 * 1000);

          const suggestions: string[] = [];
          for (let i = 0; i < 2; i++) {
            const suggTime = new Date(conflictEnd.getTime() + i * 30 * 60 * 1000);
            const mins = suggTime.getMinutes();
            if (mins % 30 !== 0) {
              suggTime.setMinutes(Math.ceil(mins / 30) * 30, 0, 0);
            }
            suggestions.push(
              suggTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
            );
          }

          return {
            slotIndex,
            message: 'You already have a confirmed tour at this time.',
            suggestions,
          };
        }

        return null;
      } catch (err) {
        console.error('Error checking buyer tour conflict:', err);
        return null;
      }
    },
    [user],
  );

  const checkSlot = useCallback(
    async (slotIndex: number, date: string, time: string) => {
      setIsChecking(true);
      const warning = await checkSlotConflict(slotIndex, date, time);

      setWarnings((prev) => {
        const filtered = prev.filter((w) => w.slotIndex !== slotIndex);
        if (warning) filtered.push(warning);
        return filtered;
      });
      setIsChecking(false);
    },
    [checkSlotConflict],
  );

  const clearWarnings = useCallback(() => setWarnings([]), []);

  return { warnings, isChecking, checkSlot, clearWarnings };
}
