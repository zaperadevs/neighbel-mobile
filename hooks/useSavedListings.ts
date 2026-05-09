import { useCallback, useEffect, useState } from 'react';

import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/src/integrations/supabase/client';

export function useSavedListings() {
  const { user, profile } = useAuth();
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(false);

  const isBuyer = profile?.role === 'buyer';

  useEffect(() => {
    if (!user || !isBuyer) {
      setSavedIds(new Set());
      return;
    }

    setIsLoading(true);
    void supabase
      .from('saved_listings')
      .select('listing_id')
      .eq('user_id', user.id)
      .then(({ data, error }) => {
        if (!error && data) {
          setSavedIds(new Set(data.map((r) => r.listing_id)));
        }
        setIsLoading(false);
      });
  }, [user, isBuyer]);

  const toggleSave = useCallback(
    async (listingId: string) => {
      if (!user) return;

      const wasSaved = savedIds.has(listingId);

      setSavedIds((prev) => {
        const next = new Set(prev);
        if (wasSaved) next.delete(listingId);
        else next.add(listingId);
        return next;
      });

      if (wasSaved) {
        const { error } = await supabase
          .from('saved_listings')
          .delete()
          .eq('user_id', user.id)
          .eq('listing_id', listingId);

        if (error) {
          setSavedIds((prev) => new Set(prev).add(listingId));
        }
      } else {
        const { error } = await supabase.from('saved_listings').insert({
          user_id: user.id,
          listing_id: listingId,
        } as never);

        if (error) {
          setSavedIds((prev) => {
            const next = new Set(prev);
            next.delete(listingId);
            return next;
          });
        }
      }
    },
    [user, savedIds],
  );

  const isSaved = useCallback((listingId: string) => savedIds.has(listingId), [savedIds]);

  return { savedIds, isSaved, toggleSave, isLoading, isBuyer };
}
