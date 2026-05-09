import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/src/integrations/supabase/client';

export interface Message {
  id: string;
  conversation_id: string;
  sender_user_id: string;
  body: string;
  created_at: string;
  read_at: string | null;
}

export interface Conversation {
  id: string;
  buyer_user_id: string;
  agent_user_id: string;
  connection_id: string | null;
  listing_id: string | null;
  created_at: string;
  other_user_name: string | null;
  other_user_avatar_url: string | null;
  other_user_role: string | null;
  other_user_seller_type: string | null;
  last_message?: Message | null;
  unread_count?: number;
}

export function useConversations() {
  const { user, profile } = useAuth();
  const isBuyer = profile?.role === 'buyer';

  const { data: conversations = [], isLoading, refetch } = useQuery({
    queryKey: ['conversations', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      const { data: archivedData } = await supabase
        .from('user_threads')
        .select('thread_id')
        .eq('user_id', user.id)
        .eq('is_archived', true);

      const archivedIds = new Set((archivedData || []).map((d) => d.thread_id));

      const { data: conversationsData, error } = await supabase
        .from('conversations')
        .select('*')
        .or(`buyer_user_id.eq.${user.id},agent_user_id.eq.${user.id}`)
        .order('created_at', { ascending: false });

      if (error || !conversationsData?.length) return [];

      const visible = conversationsData.filter((c) => !archivedIds.has(c.id));
      if (!visible.length) return [];

      const otherUserIds = visible.map((c) => (isBuyer ? c.agent_user_id : c.buyer_user_id));

      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, full_name, avatar_url, role, seller_type')
        .in('id', otherUserIds);

      const profileMap = new Map(
        (profiles || []).map((p) => [
          p.id,
          { name: p.full_name, avatarUrl: p.avatar_url, role: p.role, sellerType: p.seller_type },
        ]),
      );

      const conversationIds = visible.map((c) => c.id);
      const { data: messages } = await supabase
        .from('messages')
        .select('*')
        .in('conversation_id', conversationIds)
        .order('created_at', { ascending: false });

      const lastMessageMap = new Map<string, Message>();
      const unreadCountMap = new Map<string, number>();

      messages?.forEach((msg) => {
        if (!lastMessageMap.has(msg.conversation_id)) {
          lastMessageMap.set(msg.conversation_id, msg as Message);
        }
        if (msg.sender_user_id !== user.id && !msg.read_at) {
          unreadCountMap.set(
            msg.conversation_id,
            (unreadCountMap.get(msg.conversation_id) || 0) + 1,
          );
        }
      });

      return visible.map((conv) => {
        const otherUserId = isBuyer ? conv.agent_user_id : conv.buyer_user_id;
        const profileInfo = profileMap.get(otherUserId);
        return {
          ...conv,
          other_user_name: profileInfo?.name || (isBuyer ? 'Agent' : 'Buyer'),
          other_user_avatar_url: profileInfo?.avatarUrl || null,
          other_user_role: profileInfo?.role || null,
          other_user_seller_type: profileInfo?.sellerType || null,
          last_message: lastMessageMap.get(conv.id) || null,
          unread_count: unreadCountMap.get(conv.id) || 0,
        };
      }) as Conversation[];
    },
    enabled: !!user?.id,
  });

  return { conversations, isLoading, refetch };
}

export function useMessages(conversationId: string | null) {
  const { user } = useAuth();

  const { data: messages = [], isLoading, refetch } = useQuery({
    queryKey: ['messages', conversationId],
    queryFn: async () => {
      if (!conversationId) return [];
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });
      if (error) return [];
      return data as Message[];
    },
    enabled: !!conversationId && !!user?.id,
  });

  return { messages, isLoading, refetch };
}

export function useSendMessage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ conversationId, body }: { conversationId: string; body: string }) => {
      if (!user?.id) throw new Error('Not authenticated');
      const { data, error } = await supabase
        .from('messages')
        .insert({
          conversation_id: conversationId,
          sender_user_id: user.id,
          body,
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: ['messages', variables.conversationId] });
      void queryClient.invalidateQueries({ queryKey: ['conversations'] });
      void queryClient.invalidateQueries({ queryKey: ['agent-conversations'] });
      void queryClient.invalidateQueries({ queryKey: ['seller-conversations'] });
      void queryClient.invalidateQueries({ queryKey: ['fsbo-owner-conversations'] });
      void queryClient.invalidateQueries({ queryKey: ['unread-messages-count'] });
    },
  });
}
