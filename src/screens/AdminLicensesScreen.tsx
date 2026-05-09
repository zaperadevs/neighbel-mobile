import { useQuery } from '@tanstack/react-query';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NavHeader } from '@/components/NavHeader';
import { Colors } from '@/constants/theme';
import { useIsAdmin } from '@/hooks/useIsAdmin';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { supabase } from '@/src/integrations/supabase/client';

type SubRow = {
  id: string;
  agent_user_id: string;
  license_number: string;
  license_state_issued: string;
  license_brokerage: string | null;
  status: string;
  submitted_at: string;
};

type Row = SubRow & { agent_name: string | null };

async function fetchLicenseRows(): Promise<Row[]> {
  const { data: subs, error: e1 } = await supabase
    .from('agent_license_submissions')
    .select('id, agent_user_id, license_number, license_state_issued, license_brokerage, status, submitted_at')
    .order('submitted_at', { ascending: false })
    .limit(300);
  if (e1) throw e1;
  const list = (subs || []) as SubRow[];
  const ids = [...new Set(list.map((s) => s.agent_user_id))];
  let names: Record<string, string | null> = {};
  if (ids.length) {
    const { data: profs } = await supabase.from('profiles').select('id, full_name').in('id', ids);
    if (profs) {
      for (const p of profs) {
        names[p.id] = p.full_name;
      }
    }
  }
  return list.map((s) => ({
    ...s,
    agent_name: names[s.agent_user_id] || null,
  }));
}

export function AdminLicensesScreen() {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const insets = useSafeAreaInsets();
  const isAdmin = useIsAdmin();

  const { data: rows = [], isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['admin-license-submissions'],
    queryFn: fetchLicenseRows,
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
      <Text style={[styles.title, { color: palette.text }]}>License submissions</Text>
      <Text style={[styles.sub, { color: palette.icon }]}>Recent submissions (read-only).</Text>
      {isLoading ? (
        <ActivityIndicator style={{ marginTop: 24 }} />
      ) : error ? (
        <Text style={{ color: palette.destructive, marginTop: 16 }}>{(error as Error).message}</Text>
      ) : (
        <FlatList
          data={rows}
          keyExtractor={(r) => r.id}
          onRefresh={() => void refetch()}
          refreshing={isRefetching}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={{ color: palette.icon }}>No submissions.</Text>}
          renderItem={({ item: r }) => (
            <View style={[styles.card, { borderColor: palette.border, backgroundColor: palette.card }]}>
              <Text style={{ color: palette.text, fontWeight: '600' }}>{r.agent_name || r.agent_user_id}</Text>
              <Text style={{ color: palette.icon, marginTop: 4, fontSize: 13 }}>
                {r.license_state_issued} / {r.license_number}
              </Text>
              {r.license_brokerage ? (
                <Text style={{ color: palette.icon, marginTop: 4, fontSize: 12 }}>{r.license_brokerage}</Text>
              ) : null}
              <Text style={{ color: palette.icon, marginTop: 6, fontSize: 12, textTransform: 'capitalize' }}>
                {r.status} / {new Date(r.submitted_at).toLocaleString()}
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
