import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/src/integrations/supabase/client';

export function useMarkMessagesRead() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (conversationId: string) => {
      if (!user?.id) throw new Error('Not authenticated');
      const { error } = await supabase
        .from('messages')
        .update({ read_at: new Date().toISOString() })
        .eq('conversation_id', conversationId)
        .neq('sender_user_id', user.id)
        .is('read_at', null);
      if (error) throw error;
      return conversationId;
    },
    onMutate: async (conversationId: string) => {
      if (!user?.id) return;
      const keys = [
        ['conversations', user.id],
        ['agent-conversations', user.id],
        ['seller-conversations', user.id],
        ['fsbo-owner-conversations', user.id],
      ] as const;
      for (const key of keys) {
        queryClient.setQueryData(key as unknown as string[], (old: unknown) => {
          if (!Array.isArray(old)) return old;
          return old.map((conv: { id: string; unread_count?: number }) =>
            conv.id === conversationId ? { ...conv, unread_count: 0 } : conv,
          );
        });
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['unread-messages-count'] });
    },
  });
}
