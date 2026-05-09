import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';

import { supabase } from '@/src/integrations/supabase/client';

/**
 * Refetch thread messages when new rows arrive (same pattern as Connect postgres_changes).
 * @param messagesQueryKey — TanStack key prefix, e.g. 'messages', 'agent-messages', 'seller-messages'
 */
export function useMessageThreadRealtime(conversationId: string | null, messagesQueryKey: string) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!conversationId) return;

    const channel = supabase
      .channel(`messages-thread-${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        () => {
          void queryClient.invalidateQueries({ queryKey: [messagesQueryKey, conversationId] });
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [conversationId, messagesQueryKey, queryClient]);
}
