import { useQuery } from '@tanstack/react-query';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NavHeader } from '@/components/NavHeader';
import { Colors } from '@/constants/theme';
import { useIsAdmin } from '@/hooks/useIsAdmin';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { supabase } from '@/src/integrations/supabase/client';

export function AdminThreadsScreen() {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const insets = useSafeAreaInsets();
  const isAdmin = useIsAdmin();

  const { data: threads = [], isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['admin-conversations'],
    queryFn: async () => {
      const { data, error: e } = await supabase
        .from('conversations')
        .select('id, thread_key, buyer_user_id, agent_user_id, listing_id, created_at')
        .order('created_at', { ascending: false })
        .limit(200);
      if (e) throw e;
      return data || [];
    },
    enabled: isAdmin,
    staleTime: 15_000,
  });

  if (!isAdmin) {
    return (
      <View style={[styles.center, { paddingTop: insets.top, backgroundColor: palette.background }]}>
        <Text style={{ color: palette.text }}>Not authorized.</Text>
      </View>
    );
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top, backgroundColor: palette.background }]}>
      <NavHeader isAdmin />
      <Text style={[styles.title, { color: palette.text }]}>Threads</Text>
      <Text style={[styles.sub, { color: palette.icon }]}>Recent conversation records (read-only).</Text>
      {isLoading ? (
        <ActivityIndicator style={{ marginTop: 24 }} />
      ) : error ? (
        <Text style={{ color: palette.destructive, marginTop: 16 }}>{(error as Error).message}</Text>
      ) : (
        <FlatList
          data={threads}
          keyExtractor={(t) => t.id}
          onRefresh={() => void refetch()}
          refreshing={isRefetching}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={{ color: palette.icon }}>No threads.</Text>}
          renderItem={({ item: t }) => (
            <View style={[styles.card, { borderColor: palette.border, backgroundColor: palette.card }]}>
              <Text style={{ color: palette.text, fontWeight: '600' }} numberOfLines={1}>
                {t.thread_key}
              </Text>
              <Text style={{ color: palette.icon, marginTop: 6, fontSize: 12 }}>
                Buyer {t.buyer_user_id.slice(0, 8)}… · Agent {t.agent_user_id.slice(0, 8)}…
              </Text>
              {t.listing_id ? (
                <Text style={{ color: palette.icon, marginTop: 4, fontSize: 12 }}>Listing {t.listing_id.slice(0, 8)}…</Text>
              ) : null}
              <Text style={{ color: palette.icon, marginTop: 4, fontSize: 11 }}>
                {new Date(t.created_at).toLocaleString()}
              </Text>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 22, fontWeight: '700', marginTop: 8 },
  sub: { fontSize: 13, marginBottom: 12 },
  list: { paddingBottom: 40, gap: 10 },
  card: { padding: 12, borderRadius: 10, borderWidth: 1 },
});
