import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { NavHeader } from '@/components/NavHeader';
import { Button } from '@/components/ui/button';
import { Colors } from '@/constants/theme';
import { useAdminUnverifiedFsbo } from '@/hooks/useAdminUnverifiedFsbo';
import { useAdminUsers, type AdminUserRow } from '@/hooks/useAdminUsers';
import { useIsAdmin } from '@/hooks/useIsAdmin';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/src/integrations/supabase/client';

type Tab = 'all' | 'fsbo';

export function AdminUsersScreen() {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const insets = useSafeAreaInsets();
  const isAdmin = useIsAdmin();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<Tab>('all');
  const [q, setQ] = useState('');
  const [reason, setReason] = useState('');

  const { data: users = [], isLoading, error, refetch, isRefetching } = useAdminUsers();
  const {
    data: fsboRows = [],
    isLoading: fsboLoading,
    error: fsboError,
    refetch: refetchFsbo,
    isFetching: fsboFetching,
  } = useAdminUnverifiedFsbo(isAdmin && tab === 'fsbo');

  const statusMutation = useMutation({
    mutationFn: async (vars: { target_user_id: string; new_status: string; reason?: string }) => {
      const res = await supabase.functions.invoke('admin-update-user-status', {
        method: 'POST',
        body: vars,
      });
      if (res.error) throw new Error(res.error.message);
      const data = res.data as { error?: string } | null;
      if (data?.error) throw new Error(data.error);
      return data;
    },
    onSuccess: (_, v) => {
      const label =
        v.new_status === 'suspended' ? 'suspended' : v.new_status === 'terminated' ? 'terminated' : 'updated';
      toast({ title: `User ${label}` });
      void queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      void queryClient.invalidateQueries({ queryKey: ['admin-unverified-fsbo'] });
      setReason('');
    },
    onError: (err: Error) => {
      toast({ title: err.message || 'Action failed', variant: 'destructive' });
    },
  });

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return users;
    return users.filter(
      (u) =>
        u.email.toLowerCase().includes(s) ||
        (u.full_name && u.full_name.toLowerCase().includes(s)) ||
        u.role.toLowerCase().includes(s) ||
        (u.status && u.status.toLowerCase().includes(s)),
    );
  }, [users, q]);

  const promptStatus = (u: AdminUserRow, new_status: 'suspended' | 'terminated' | 'active') => {
    const title =
      new_status === 'suspended' ? 'Suspend user?' : new_status === 'terminated' ? 'Terminate user?' : 'Reactivate user?';
    Alert.alert(title, u.email, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Confirm',
        style: new_status === 'terminated' ? 'destructive' : 'default',
        onPress: () =>
          statusMutation.mutate({
            target_user_id: u.id,
            new_status,
            reason: reason.trim() || undefined,
          }),
      },
    ]);
  };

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
      <Text style={[styles.title, { color: palette.text }]}>Users</Text>
      <View style={styles.tabs}>
        <Pressable
          onPress={() => setTab('all')}
          style={[styles.tab, tab === 'all' && { borderBottomColor: palette.primary, borderBottomWidth: 2 }]}>
          <Text style={{ color: palette.text, fontWeight: tab === 'all' ? '700' : '400' }}>All users</Text>
        </Pressable>
        <Pressable
          onPress={() => setTab('fsbo')}
          style={[styles.tab, tab === 'fsbo' && { borderBottomColor: palette.primary, borderBottomWidth: 2 }]}>
          <Text style={{ color: palette.text, fontWeight: tab === 'fsbo' ? '700' : '400' }}>Unverified FSBO</Text>
        </Pressable>
      </View>

      {tab === 'all' ? (
        <>
          <Text style={[styles.sub, { color: palette.icon }]}>Search and manage accounts via admin API.</Text>
          <TextInput
            value={reason}
            onChangeText={setReason}
            placeholder="Optional reason (suspend/terminate)"
            placeholderTextColor={palette.icon}
            style={[styles.search, { color: palette.text, borderColor: palette.border, backgroundColor: palette.card }]}
          />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="Search email, name, role"
            placeholderTextColor={palette.icon}
            style={[styles.search, { color: palette.text, borderColor: palette.border, backgroundColor: palette.card }]}
          />
          {isLoading ? (
            <ActivityIndicator style={{ marginTop: 24 }} />
          ) : error ? (
            <Text style={{ color: palette.destructive, marginTop: 16 }}>{(error as Error).message}</Text>
          ) : (
            <FlatList
              data={filtered}
              keyExtractor={(u) => u.id}
              onRefresh={() => void refetch()}
              refreshing={isRefetching}
              contentContainerStyle={styles.list}
              ListEmptyComponent={<Text style={{ color: palette.icon }}>No users match.</Text>}
              renderItem={({ item: u }) => (
                <View style={[styles.card, { borderColor: palette.border, backgroundColor: palette.card }]}>
                  <Text style={{ color: palette.text, fontWeight: '600' }}>{u.full_name || '(no name)'}</Text>
                  <Text style={{ color: palette.icon, marginTop: 4, fontSize: 13 }}>{u.email}</Text>
                  <Text style={{ color: palette.icon, marginTop: 6, fontSize: 12 }}>
                    Role: {u.role}
                    {u.seller_type ? ` / ${u.seller_type}` : ''} / Status: {u.status}
                  </Text>
                  <View style={styles.actions}>
                    {u.status !== 'active' ? (
                      <Button title="Reactivate" size="sm" variant="outline" onPress={() => promptStatus(u, 'active')} />
                    ) : null}
                    {u.status !== 'suspended' ? (
                      <Button title="Suspend" size="sm" variant="outline" onPress={() => promptStatus(u, 'suspended')} />
                    ) : null}
                    {u.status !== 'terminated' ? (
                      <Button
                        title="Terminate"
                        size="sm"
                        variant="destructive"
                        onPress={() => promptStatus(u, 'terminated')}
                      />
                    ) : null}
                  </View>
                </View>
              )}
            />
          )}
        </>
      ) : (
        <>
          <Text style={[styles.sub, { color: palette.icon }]}>FSBO accounts pending email verification.</Text>
          {fsboLoading ? (
            <ActivityIndicator style={{ marginTop: 24 }} />
          ) : fsboError ? (
            <Text style={{ color: palette.destructive, marginTop: 16 }}>{(fsboError as Error).message}</Text>
          ) : (
            <FlatList
              data={fsboRows}
              keyExtractor={(r) => r.user_id}
              onRefresh={() => void refetchFsbo()}
              refreshing={fsboFetching}
              contentContainerStyle={styles.list}
              ListEmptyComponent={<Text style={{ color: palette.icon }}>No unverified FSBO users.</Text>}
              renderItem={({ item: r }) => (
                <View style={[styles.card, { borderColor: palette.border, backgroundColor: palette.card }]}>
                  <Text style={{ color: palette.text, fontWeight: '600' }}>{r.full_name || '(no name)'}</Text>
                  <Text style={{ color: palette.icon, marginTop: 4, fontSize: 13 }}>{r.email}</Text>
                  <Text style={{ color: palette.icon, marginTop: 4, fontSize: 12 }}>
                    Since {new Date(r.created_at).toLocaleDateString()}
                  </Text>
                </View>
              )}
            />
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 22, fontWeight: '700', marginTop: 8 },
  sub: { fontSize: 13, marginTop: 6, marginBottom: 8 },
  tabs: { flexDirection: 'row', gap: 16, marginBottom: 8 },
  tab: { paddingVertical: 8 },
  search: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 10 },
  list: { paddingBottom: 40, gap: 10 },
  card: { padding: 12, borderRadius: 10, borderWidth: 1 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
});
