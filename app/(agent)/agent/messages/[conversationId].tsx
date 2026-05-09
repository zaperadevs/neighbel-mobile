import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { NavHeader } from '@/components/NavHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useAgentConversations, useAgentMessages, useAgentSendMessage } from '@/hooks/useAgentConversations';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useMarkMessagesRead } from '@/hooks/useMarkMessagesRead';
import { useMessageThreadRealtime } from '@/hooks/useMessageThreadRealtime';
import { useThreadArchive } from '@/hooks/useThreadArchive';
import { rpcSetLastOpenedThread } from '@/src/integrations/supabase/queries/user-message-state';
import { supabase } from '@/src/integrations/supabase/client';

export default function AgentMessageThreadScreen() {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useAuth();
  const params = useLocalSearchParams<{ conversationId: string }>();
  const conversationId =
    typeof params.conversationId === 'string'
      ? params.conversationId
      : Array.isArray(params.conversationId)
        ? params.conversationId[0]
        : null;

  const { conversations } = useAgentConversations();
  const conv = conversations.find((c) => c.id === conversationId);
  const { data: messages = [], isLoading } = useAgentMessages(conversationId);
  const send = useAgentSendMessage();
  const markRead = useMarkMessagesRead();
  const { archiveThread, isArchiving } = useThreadArchive();
  const [body, setBody] = useState('');

  useMessageThreadRealtime(conversationId, 'agent-messages');

  useEffect(() => {
    if (!conversationId || !user?.id) return;
    void rpcSetLastOpenedThread(supabase, conversationId);
  }, [conversationId, user?.id]);

  useEffect(() => {
    if (conversationId) void markRead.mutateAsync(conversationId).catch(() => {});
    // markRead identity changes each render from useMutation
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once per conversationId
  }, [conversationId]);

  async function onSend() {
    const t = body.trim();
    if (!t || !conversationId) return;
    setBody('');
    try {
      const isSeller = conv?.other_user_role === 'seller';
      await send.mutateAsync({
        conversationId,
        body: t,
        listingId: isSeller ? conv?.listing_id || undefined : undefined,
        sellerUserId: isSeller ? conv?.buyer_user_id : undefined,
      });
    } catch {
      setBody(t);
    }
  }

  return (
    <KeyboardAvoidingView
      style={[styles.root, { paddingTop: insets.top, backgroundColor: palette.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={64}>
      <NavHeader userRole="agent" />
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          paddingHorizontal: 16,
          paddingVertical: 8,
        }}>
        <Text onPress={() => router.back()} style={{ color: palette.primary, fontWeight: '600' }}>
          Back
        </Text>
        <Text
          onPress={() =>
            conversationId
              ? Alert.alert('Hide conversation?', 'You can start it again if someone messages you.', [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Hide',
                    style: 'destructive',
                    onPress: () =>
                      void archiveThread(conversationId).then(() => router.back()).catch(() => {}),
                  },
                ])
              : undefined
          }
          style={{ color: palette.destructive, fontWeight: '600', opacity: isArchiving ? 0.5 : 1 }}>
          Hide
        </Text>
      </View>
      {conv ? (
        <Text style={{ color: palette.icon, paddingHorizontal: 16, marginBottom: 8 }} numberOfLines={2}>
          {conv.other_user_name} ({conv.other_user_role === 'seller' ? 'Seller' : 'Buyer'})
          {conv.listing_address ? ` · ${conv.listing_address}` : ''}
        </Text>
      ) : null}
      {isLoading ? (
        <ActivityIndicator style={{ marginTop: 16 }} />
      ) : (
        <FlatList
          data={messages}
          keyExtractor={(m) => m.id}
          contentContainerStyle={styles.thread}
          renderItem={({ item }) => {
            const mine = item.sender_user_id === user?.id;
            return (
              <View
                style={[
                  styles.bubble,
                  mine
                    ? { alignSelf: 'flex-end', backgroundColor: palette.primary }
                    : { alignSelf: 'flex-start', backgroundColor: palette.border },
                ]}>
                <Text style={{ color: mine ? '#fff' : palette.text }}>{item.body}</Text>
              </View>
            );
          }}
        />
      )}
      <View style={[styles.composer, { borderTopColor: palette.border, paddingBottom: insets.bottom + 8 }]}>
        <Input
          value={body}
          onChangeText={setBody}
          placeholder="Message"
          style={{ flex: 1, marginRight: 8 }}
          onSubmitEditing={() => void onSend()}
        />
        <Button title="Send" variant="hero" onPress={() => void onSend()} disabled={send.isPending} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  thread: { padding: 16, gap: 8, flexGrow: 1 },
  bubble: { maxWidth: '85%', padding: 12, borderRadius: 12 },
  composer: { flexDirection: 'row', alignItems: 'center', padding: 12, borderTopWidth: StyleSheet.hairlineWidth },
});
