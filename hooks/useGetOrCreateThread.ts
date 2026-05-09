import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';

import { useAuth } from '@/contexts/AuthContext';
import { generateThreadKey } from '@/src/lib/thread-utils';
import { supabase } from '@/src/integrations/supabase/client';

async function unarchiveIfNeeded(userId: string, threadId: string) {
  const { data: existing } = await supabase
    .from('user_threads')
    .select('id, is_archived')
    .eq('user_id', userId)
    .eq('thread_id', threadId)
    .maybeSingle();

  if (existing?.is_archived) {
    await supabase
      .from('user_threads')
      .update({ is_archived: false, archived_at: null })
      .eq('id', existing.id);
  }
}

function defaultMessagePath(role: string | undefined): string {
  switch (role) {
    case 'agent':
      return '/agent/messages';
    case 'seller':
      return '/seller/messages';
    default:
      return '/messages';
  }
}

export function useGetOrCreateThread() {
  const { user, profile } = useAuth();
  const queryClient = useQueryClient();
  const router = useRouter();

  const mutation = useMutation({
    mutationFn: async ({
      otherUserId,
      listingId,
      navigateAfter = true,
      navigatePath,
    }: {
      otherUserId: string;
      listingId?: string;
      navigateAfter?: boolean;
      navigatePath?: string;
    }) => {
      if (!user?.id) throw new Error('Not authenticated');

      const threadKey = generateThreadKey(user.id, otherUserId);

      const { data: existingConv, error: findError } = await supabase
        .from('conversations')
        .select('id')
        .eq('thread_key', threadKey)
        .maybeSingle();

      if (findError) throw findError;

      let conversationId: string;

      if (existingConv) {
        await unarchiveIfNeeded(user.id, existingConv.id);
        conversationId = existingConv.id;
      } else {
        const isCurrentUserAgent = profile?.role === 'agent';
        const { data: newConv, error: createError } = await supabase
          .from('conversations')
          .insert({
            buyer_user_id: isCurrentUserAgent ? otherUserId : user.id,
            agent_user_id: isCurrentUserAgent ? user.id : otherUserId,
            listing_id: listingId || null,
            thread_key: threadKey,
          } as never)
          .select('id')
          .single();

        if (createError) throw createError;
        conversationId = (newConv as { id: string }).id;
      }

      return { conversationId, navigateAfter, navigatePath };
    },
    onSuccess: async (result) => {
      await supabase.rpc('set_last_opened_thread', { p_thread_id: result.conversationId });
      void queryClient.invalidateQueries({ queryKey: ['conversations'] });
      void queryClient.invalidateQueries({ queryKey: ['agent-conversations'] });
      void queryClient.invalidateQueries({ queryKey: ['seller-conversations'] });
      void queryClient.invalidateQueries({ queryKey: ['fsbo-owner-conversations'] });

      if (result.navigateAfter) {
        const base = result.navigatePath || defaultMessagePath(profile?.role);
        router.push(`${base}/${result.conversationId}` as never);
      }
    },
  });

  return {
    getOrCreateThread: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.error,
  };
}
