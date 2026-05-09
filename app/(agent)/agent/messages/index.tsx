import { ActivityIndicator, Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect } from 'react';

import { NavHeader } from '@/components/NavHeader';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAgentConversations } from '@/hooks/useAgentConversations';
import { useThreadArchive } from '@/hooks/useThreadArchive';

export default function AgentMessagesListScreen() {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{ conversationId?: string; threadId?: string }>();
  const deepId =
    (typeof params.conversationId === 'string' ? params.conversationId : null) ||
    (typeof params.threadId === 'string' ? params.threadId : null);
  const { conversations, isLoading } = useAgentConversations();
  const { archiveThread, isArchiving } = useThreadArchive();

  useEffect(() => {
    if (deepId) router.replace(`/agent/messages/${deepId}` as never);
  }, [deepId, router]);

  return (
    <View style={[styles.root, { paddingTop: insets.top, backgroundColor: palette.background }]}>
      <NavHeader userRole="agent" />
      {isLoading ? (
        <ActivityIndicator style={{ marginTop: 24 }} />
      ) : (
        <FlatList
          data={conversations}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={{ color: palette.icon, padding: 16 }}>No conversations yet.</Text>}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => router.push(`/agent/messages/${item.id}` as never)}
              onLongPress={() =>
                Alert.alert('Hide conversation?', 'You can start it again if someone messages you.', [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Hide',
                    style: 'destructive',
                    onPress: () => void archiveThread(item.id).catch(() => {}),
                  },
                ])
              }
              disabled={isArchiving}
              style={[styles.row, { borderBottomColor: palette.border }]}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: palette.text, fontWeight: '600' }}>{item.other_user_name}</Text>
                <Text style={{ color: palette.icon, fontSize: 11, marginTop: 2 }}>
                  {item.other_user_role === 'seller' ? 'Seller' : 'Buyer'}
                  {item.listing_address ? ` · ${item.listing_address}` : ''}
                </Text>
                <Text style={{ color: palette.icon, marginTop: 4 }} numberOfLines={1}>
                  {item.last_message?.body ?? '—'}
                </Text>
              </View>
              {item.unread_count ? (
                <View style={[styles.badge, { backgroundColor: palette.primary }]}>
                  <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>{item.unread_count}</Text>
                </View>
              ) : null}
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  list: { paddingBottom: 32 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  badge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
});
