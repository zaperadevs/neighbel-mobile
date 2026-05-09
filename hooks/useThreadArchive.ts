import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/src/integrations/supabase/client';

type RpcResult = { success: boolean; error?: string } | null;

export function useThreadArchive() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const archiveMutation = useMutation({
    mutationFn: async (threadId: string) => {
      if (!user?.id) throw new Error('Not authenticated');
      if (!threadId) throw new Error('Missing thread ID');

      const { data, error } = await supabase.rpc('hide_thread_for_me', {
        p_thread_id: threadId,
      });

      if (error) throw error;

      const result = data as RpcResult;
      if (result && !result.success) {
        throw new Error(result.error || 'Failed to archive thread');
      }
      return threadId;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['conversations'] });
      void queryClient.invalidateQueries({ queryKey: ['agent-conversations'] });
      void queryClient.invalidateQueries({ queryKey: ['seller-conversations'] });
      void queryClient.invalidateQueries({ queryKey: ['fsbo-owner-conversations'] });
      void queryClient.invalidateQueries({ queryKey: ['unread-messages-count'] });
    },
  });

  const unarchiveMutation = useMutation({
    mutationFn: async (threadId: string) => {
      if (!user?.id) throw new Error('Not authenticated');
      if (!threadId) throw new Error('Missing thread ID');

      const { data, error } = await supabase.rpc('unhide_thread_for_me', {
        p_thread_id: threadId,
      });

      if (error) throw error;

      const result = data as RpcResult;
      if (result && !result.success) {
        throw new Error(result.error || 'Failed to unarchive thread');
      }
      return threadId;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['conversations'] });
      void queryClient.invalidateQueries({ queryKey: ['agent-conversations'] });
      void queryClient.invalidateQueries({ queryKey: ['seller-conversations'] });
      void queryClient.invalidateQueries({ queryKey: ['fsbo-owner-conversations'] });
    },
  });

  return {
    archiveThread: archiveMutation.mutateAsync,
    unarchiveThread: unarchiveMutation.mutateAsync,
    isArchiving: archiveMutation.isPending,
    isUnarchiving: unarchiveMutation.isPending,
  };
}
