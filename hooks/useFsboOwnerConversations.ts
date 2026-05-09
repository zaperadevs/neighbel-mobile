import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/contexts/AuthContext';
import { logCommunicationAudit } from '@/hooks/communication-audit';
import { supabase } from '@/src/integrations/supabase/client';

export type FsboMessage = {
  id: string;
  conversation_id: string;
  sender_user_id: string;
  body: string;
  created_at: string;
  read_at: string | null;
};

export type FsboConversation = {
  id: string;
  buyer_user_id: string;
  agent_user_id: string;
  listing_id: string | null;
  created_at: string;
  other_user_name: string | null;
  other_user_avatar_url: string | null;
  listing_address?: string;
  last_message?: FsboMessage | null;
  unread_count?: number;
};

function otherParticipantId(
  conv: { buyer_user_id: string; agent_user_id: string },
  me: string,
): string {
  if (conv.buyer_user_id === me) return conv.agent_user_id;
  if (conv.agent_user_id === me) return conv.buyer_user_id;
  return conv.buyer_user_id;
}

export function useFsboOwnerConversations() {
  const { user, profile } = useAuth();
  const enabled =
    !!user?.id && profile?.role === 'seller' && profile?.seller_type === 'for_sale_by_owner';

  const { data: conversations = [], isLoading, refetch } = useQuery({
    queryKey: ['fsbo-owner-conversations', user?.id],
    queryFn: async (): Promise<FsboConversation[]> => {
      if (!user?.id || !enabled) return [];
      const { data: archivedData } = await supabase
        .from('user_threads')
        .select('thread_id')
        .eq('user_id', user.id)
        .eq('is_archived', true);
      const archivedIds = new Set((archivedData || []).map((d) => d.thread_id));
      const { data: myListings, error: listingsError } = await supabase
        .from('listings')
        .select('id, address_line1')
        .eq('seller_user_id', user.id);
      if (listingsError || !myListings?.length) return [];
      const listingIds = myListings.map((l) => l.id);
      const listingMap = new Map(myListings.map((l) => [l.id, l]));
      const { data: conversationsData, error: convError } = await supabase
        .from('conversations')
        .select('*')
        .in('listing_id', listingIds)
        .order('created_at', { ascending: false });
      if (convError || !conversationsData?.length) return [];
      const visible = conversationsData.filter((c) => !archivedIds.has(c.id));
      if (!visible.length) return [];
      const otherIds = [...new Set(visible.map((c) => otherParticipantId(c, user.id)))];
      const { data: profs } = await supabase
        .from('profiles')
        .select('id, full_name, avatar_url')
        .in('id', otherIds);
      const pmap = new Map((profs || []).map((p) => [p.id, { name: p.full_name, avatar: p.avatar_url }]));
      const convIds = visible.map((c) => c.id);
      const { data: messages } = await supabase
        .from('messages')
        .select('*')
        .in('conversation_id', convIds)
        .order('created_at', { ascending: false });
      const lastMap = new Map<string, FsboMessage>();
      const unreadMap = new Map<string, number>();
      messages?.forEach((msg) => {
        if (!lastMap.has(msg.conversation_id)) lastMap.set(msg.conversation_id, msg as FsboMessage);
        if (msg.sender_user_id !== user.id && !msg.read_at) {
          unreadMap.set(msg.conversation_id, (unreadMap.get(msg.conversation_id) || 0) + 1);
        }
      });
      return visible.map((conv) => {
        const oid = otherParticipantId(conv, user.id);
        const p = pmap.get(oid);
        const listing = conv.listing_id ? listingMap.get(conv.listing_id) : null;
        return {
          ...conv,
          other_user_name: p?.name || 'Contact',
          other_user_avatar_url: p?.avatar || null,
          listing_address: listing?.address_line1,
          last_message: lastMap.get(conv.id) || null,
          unread_count: unreadMap.get(conv.id) || 0,
        };
      });
    },
    enabled,
  });

  return { conversations, isLoading, refetch };
}

export function useFsboOwnerMessages(conversationId: string | null) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['fsbo-owner-messages', conversationId],
    queryFn: async () => {
      if (!conversationId) return [];
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });
      if (error) return [];
      return data as FsboMessage[];
    },
    enabled: !!conversationId && !!user?.id,
  });
}

export function useFsboOwnerSendMessage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: {
      conversationId: string;
      body: string;
      listingId?: string;
      agentUserId?: string;
    }) => {
      if (!user?.id) throw new Error('Not authenticated');
      const { data, error } = await supabase
        .from('messages')
        .insert({ conversation_id: vars.conversationId, sender_user_id: user.id, body: vars.body })
        .select()
        .single();
      if (error) throw error;
      if (vars.listingId && vars.agentUserId) {
        await logCommunicationAudit({
          eventType: 'seller_replied',
          listingId: vars.listingId,
          sellerUserId: user.id,
          agentUserId: vars.agentUserId,
          messageId: data.id,
          actorUserId: user.id,
        });
      }
      return data;
    },
    onSuccess: (_, v) => {
      void qc.invalidateQueries({ queryKey: ['fsbo-owner-messages', v.conversationId] });
      void qc.invalidateQueries({ queryKey: ['fsbo-owner-conversations'] });
    },
  });
}
