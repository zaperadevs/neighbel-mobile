import { useEffect } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';

import { NavHeader } from '@/components/NavHeader';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useSellerListingConversations } from '@/hooks/useSellerListingConversations';
import { useThreadArchive } from '@/hooks/useThreadArchive';

export default function SellerListingMessagesListScreen() {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{ conversationId?: string; threadId?: string }>();
  const deepId =
    (typeof params.conversationId === 'string' ? params.conversationId : null) ||
    (typeof params.threadId === 'string' ? params.threadId : null);
  const { conversations, isLoading } = useSellerListingConversations();
  const { archiveThread, isArchiving } = useThreadArchive();

  useEffect(() => {
    if (deepId) router.replace(`/seller/messages/${deepId}` as never);
  }, [deepId, router]);

  return (
    <View style={[styles.root, { paddingTop: insets.top, backgroundColor: palette.background }]}>
      <NavHeader userRole="seller" sellerType="listing_agent" />
      <View style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
        <Text style={[styles.title, { color: palette.text }]}>Messages</Text>
        <Text style={{ color: palette.icon, marginTop: 4 }}>Conversations with your listing agent.</Text>
        <Link href="/seller/listings" asChild>
          <Text style={{ color: palette.primary, marginTop: 12, fontWeight: '600' }}>Back to listings</Text>
        </Link>
      </View>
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
              onPress={() => router.push(`/seller/messages/${item.id}` as never)}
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
              style={[styles.row, { borderBottomColor: palette.border }]}
              disabled={isArchiving}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: palette.text, fontWeight: '600' }}>{item.other_user_name}</Text>
                {item.listing_address ? (
                  <Text style={{ color: palette.icon, marginTop: 4, fontSize: 12 }} numberOfLines={1}>
                    {item.listing_address}
                  </Text>
                ) : null}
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
  title: { fontSize: 22, fontWeight: '700' },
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
