import { useQuery } from '@tanstack/react-query';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NavHeader } from '@/components/NavHeader';
import { Colors } from '@/constants/theme';
import { useIsAdmin } from '@/hooks/useIsAdmin';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { supabase } from '@/src/integrations/supabase/client';

export function AdminAdminsScreen() {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const insets = useSafeAreaInsets();
  const isAdmin = useIsAdmin();

  const { data: rows = [], isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['admin-allowlist'],
    queryFn: async () => {
      const { data, error: e } = await supabase.from('admin_allowlist').select('email, created_at, added_by').order('created_at', {
        ascending: false,
      });
      if (e) throw e;
      return data || [];
    },
    enabled: isAdmin,
    staleTime: 60_000,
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
      <Text style={[styles.title, { color: palette.text }]}>Admin allowlist</Text>
      <Text style={[styles.sub, { color: palette.icon }]}>
        Emails permitted for admin access. Invites and edits use web admin.
      </Text>
      {isLoading ? (
        <ActivityIndicator style={{ marginTop: 24 }} />
      ) : error ? (
        <Text style={{ color: palette.destructive, marginTop: 16 }}>{(error as Error).message}</Text>
      ) : (
        <FlatList
          data={rows}
          keyExtractor={(r) => r.email}
          onRefresh={() => void refetch()}
          refreshing={isRefetching}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={{ color: palette.icon }}>No rows (or no access).</Text>}
          renderItem={({ item: r }) => (
            <View style={[styles.card, { borderColor: palette.border, backgroundColor: palette.card }]}>
              <Text style={{ color: palette.text, fontWeight: '600' }}>{r.email}</Text>
              <Text style={{ color: palette.icon, marginTop: 4, fontSize: 12 }}>
                Added {new Date(r.created_at).toLocaleDateString()}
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
