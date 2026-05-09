import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/contexts/AuthContext';
import { logCommunicationAudit } from '@/hooks/communication-audit';
import { supabase } from '@/src/integrations/supabase/client';

export interface AgentMessage {
  id: string;
  conversation_id: string;
  sender_user_id: string;
  body: string;
  created_at: string;
  read_at: string | null;
}

export interface AgentConversation {
  id: string;
  buyer_user_id: string;
  agent_user_id: string;
  listing_id: string | null;
  connection_id: string | null;
  created_at: string;
  other_user_name: string | null;
  other_user_avatar_url: string | null;
  other_user_role: 'buyer' | 'seller';
  listing_address?: string;
  last_message?: AgentMessage | null;
  unread_count?: number;
}

export function useAgentConversations() {
  const { user, profile } = useAuth();
  const isAgent = profile?.role === 'agent';

  const { data: conversations = [], isLoading, refetch } = useQuery({
    queryKey: ['agent-conversations', user?.id],
    queryFn: async (): Promise<AgentConversation[]> => {
      if (!user?.id || !isAgent) return [];
      const { data: archivedData } = await supabase
        .from('user_threads')
        .select('thread_id')
        .eq('user_id', user.id)
        .eq('is_archived', true);
      const archivedIds = new Set((archivedData || []).map((d) => d.thread_id));
      const { data: conversationsData, error } = await supabase
        .from('conversations')
        .select('*')
        .eq('agent_user_id', user.id)
        .order('created_at', { ascending: false });
      if (error || !conversationsData?.length) return [];
      const visible = conversationsData.filter((c) => !archivedIds.has(c.id));
      if (!visible.length) return [];
      const buyerIds = [...new Set(visible.map((c) => c.buyer_user_id))];
      const listingIds = visible.filter((c) => c.listing_id).map((c) => c.listing_id as string);
      let listingsMap = new Map<string, { address: string; seller_user_id: string | null }>();
      if (listingIds.length) {
        const { data: listings } = await supabase
          .from('listings')
          .select('id, address_line1, seller_user_id')
          .in('id', listingIds);
        listings?.forEach((l) => {
          listingsMap.set(l.id, { address: l.address_line1, seller_user_id: l.seller_user_id });
        });
      }
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, full_name, role, avatar_url')
        .in('id', buyerIds);
      const profileMap = new Map(
        (profiles || []).map((p) => [p.id, { name: p.full_name, role: p.role, avatarUrl: p.avatar_url }]),
      );
      const conversationIds = visible.map((c) => c.id);
      const { data: messages } = await supabase
        .from('messages')
        .select('*')
        .in('conversation_id', conversationIds)
        .order('created_at', { ascending: false });
      const lastMessageMap = new Map<string, AgentMessage>();
      const unreadCountMap = new Map<string, number>();
      messages?.forEach((msg) => {
        if (!lastMessageMap.has(msg.conversation_id)) {
          lastMessageMap.set(msg.conversation_id, msg as AgentMessage);
        }
        if (msg.sender_user_id !== user.id && !msg.read_at) {
          unreadCountMap.set(msg.conversation_id, (unreadCountMap.get(msg.conversation_id) || 0) + 1);
        }
      });
      return visible.map((conv) => {
        const listing = conv.listing_id ? listingsMap.get(conv.listing_id) : null;
        const profileInfo = profileMap.get(conv.buyer_user_id);
        const isSeller = listing?.seller_user_id === conv.buyer_user_id;
        return {
          ...conv,
          other_user_name: profileInfo?.name || (isSeller ? 'Seller' : 'Buyer'),
          other_user_avatar_url: profileInfo?.avatarUrl || null,
          other_user_role: isSeller ? 'seller' : 'buyer',
          listing_address: listing?.address,
          last_message: lastMessageMap.get(conv.id) || null,
          unread_count: unreadCountMap.get(conv.id) || 0,
        } as AgentConversation;
      });
    },
    enabled: !!user?.id && isAgent,
  });

  return { conversations, isLoading, refetch };
}

export function useAgentMessages(conversationId: string | null) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['agent-messages', conversationId],
    queryFn: async () => {
      if (!conversationId) return [];
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });
      if (error) return [];
      return data as AgentMessage[];
    },
    enabled: !!conversationId && !!user?.id,
  });
}

export function useAgentSendMessage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (vars: {
      conversationId: string;
      body: string;
      listingId?: string;
      sellerUserId?: string;
    }) => {
      if (!user?.id) throw new Error('Not authenticated');
      const { data, error } = await supabase
        .from('messages')
        .insert({ conversation_id: vars.conversationId, sender_user_id: user.id, body: vars.body })
        .select()
        .single();
      if (error) throw error;
      if (vars.listingId && vars.sellerUserId) {
        await logCommunicationAudit({
          eventType: 'agent_replied',
          listingId: vars.listingId,
          sellerUserId: vars.sellerUserId,
          agentUserId: user.id,
          messageId: data.id,
          actorUserId: user.id,
        });
      }
      return data;
    },
    onSuccess: (_, v) => {
      void queryClient.invalidateQueries({ queryKey: ['agent-messages', v.conversationId] });
      void queryClient.invalidateQueries({ queryKey: ['agent-conversations'] });
      void queryClient.invalidateQueries({ queryKey: ['seller-conversations'] });
      void queryClient.invalidateQueries({ queryKey: ['unread-messages-count'] });
    },
  });
}
