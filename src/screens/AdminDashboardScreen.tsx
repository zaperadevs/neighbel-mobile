import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Link } from 'expo-router';
import { useQuery } from '@tanstack/react-query';

import { NavHeader } from '@/components/NavHeader';
import { Button } from '@/components/ui/button';
import { Colors } from '@/constants/theme';
import { useIsAdmin } from '@/hooks/useIsAdmin';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { formatPrice } from '@/src/lib/format-price';
import { supabase } from '@/src/integrations/supabase/client';

type AgentRow = {
  id: string;
  full_name: string | null;
  brokerage: string | null;
  license_status: string;
  license_state_issued: string | null;
  service_areas: string | null;
};

type ListingRow = {
  id: string;
  address_line1: string;
  city: string;
  state: string;
  zip: string;
  price: number;
  status: string;
  agent_user_id: string | null;
  owner_user_id: string;
  is_fsbo: boolean;
  created_at: string;
  contactName: string | null;
};

const LICENSE_FILTERS = ['all', 'verified', 'pending', 'rejected', 'unverified'] as const;
const LISTING_FILTERS = ['all', 'active', 'inactive', 'draft'] as const;

function listingFilterMatches(filter: (typeof LISTING_FILTERS)[number], status: string) {
  if (filter === 'all') return true;
  if (filter === 'inactive') return status === 'inactive' || status === 'pending';
  return status === filter;
}

export function AdminDashboardScreen() {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const insets = useSafeAreaInsets();
  const isAdmin = useIsAdmin();
  const [agentSearch, setAgentSearch] = useState('');
  const [licenseFilter, setLicenseFilter] = useState<(typeof LICENSE_FILTERS)[number]>('all');
  const [listingSearch, setListingSearch] = useState('');
  const [listingStatusFilter, setListingStatusFilter] = useState<(typeof LISTING_FILTERS)[number]>('all');

  const { data: agents = [], isLoading: agentsLoading } = useQuery({
    queryKey: ['admin-all-agents'],
    queryFn: async (): Promise<AgentRow[]> => {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, brokerage, license_status, license_state_issued, service_areas, license_brokerage')
        .eq('role', 'agent')
        .order('full_name', { ascending: true });
      if (error) throw error;
      return (data || []).map((a) => ({
        ...a,
        brokerage: a.license_brokerage || a.brokerage || null,
      }));
    },
    enabled: isAdmin,
    staleTime: 30_000,
  });

  const { data: listings = [], isLoading: listingsLoading } = useQuery({
    queryKey: ['admin-all-listings'],
    queryFn: async (): Promise<ListingRow[]> => {
      const { data, error } = await supabase
        .from('listings')
        .select('id, address_line1, city, state, zip, price, status, agent_user_id, owner_user_id, created_at, is_fsbo')
        .order('created_at', { ascending: false });
      if (error) throw error;
      const rows = data || [];
      const userIds = [...new Set(rows.map((l) => l.agent_user_id || l.owner_user_id).filter(Boolean))] as string[];
      let map: Record<string, string | null> = {};
      if (userIds.length) {
        const { data: profs } = await supabase.from('profiles').select('id, full_name').in('id', userIds);
        if (profs) map = profs.reduce((acc, p) => ({ ...acc, [p.id]: p.full_name }), {} as Record<string, string | null>);
      }
      return rows.map((l) => {
        const uid = l.agent_user_id || l.owner_user_id;
        return { ...l, contactName: uid ? map[uid] ?? null : null };
      });
    },
    enabled: isAdmin,
    staleTime: 30_000,
  });

  const filteredAgents = useMemo(() => {
    const q = agentSearch.trim().toLowerCase();
    return agents.filter((a) => {
      const matchSearch =
        !q ||
        a.full_name?.toLowerCase().includes(q) ||
        a.brokerage?.toLowerCase().includes(q) ||
        a.license_state_issued?.toLowerCase().includes(q) ||
        a.service_areas?.toLowerCase().includes(q);
      const matchLic = licenseFilter === 'all' || a.license_status === licenseFilter;
      return matchSearch && matchLic;
    });
  }, [agents, agentSearch, licenseFilter]);

  const filteredListings = useMemo(() => {
    const q = listingSearch.trim().toLowerCase();
    return listings.filter((l) => {
      const hay = `${l.address_line1} ${l.city} ${l.state} ${l.zip} ${l.contactName ?? ''}`.toLowerCase();
      const matchSearch = !q || hay.includes(q);
      const matchStatus = listingFilterMatches(listingStatusFilter, l.status);
      return matchSearch && matchStatus;
    });
  }, [listings, listingSearch, listingStatusFilter]);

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
      <View style={[styles.banner, { backgroundColor: palette.card, borderColor: palette.border }]}>
        <Text style={[styles.bannerText, { color: palette.text }]}>
          Admin view — agents and listings (read-only on mobile).
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.navRow}>
          <Link href="/admin/users" asChild>
            <Button title="Users" variant="outline" size="sm" />
          </Link>
          <Link href="/admin/licenses" asChild>
            <Button title="Licenses" variant="outline" size="sm" />
          </Link>
          <Link href="/admin/threads" asChild>
            <Button title="Threads" variant="outline" size="sm" />
          </Link>
          <Link href="/admin/admins" asChild>
            <Button title="Admins" variant="outline" size="sm" />
          </Link>
          <Link href="/admin/discover" asChild>
            <Button title="Discover" variant="outline" size="sm" />
          </Link>
        </View>

        <Text style={[styles.h2, { color: palette.text }]}>All agents</Text>
        <TextInput
          value={agentSearch}
          onChangeText={setAgentSearch}
          placeholder="Search name, brokerage, state…"
          placeholderTextColor={palette.icon}
          style={[styles.search, { color: palette.text, borderColor: palette.border, backgroundColor: palette.card }]}
        />
        <View style={styles.chips}>
          {LICENSE_FILTERS.map((f) => (
            <Pressable
              key={f}
              onPress={() => setLicenseFilter(f)}
              style={[
                styles.chip,
                {
                  borderColor: palette.border,
                  backgroundColor: licenseFilter === f ? palette.primary : palette.card,
                },
              ]}>
              <Text style={{ color: licenseFilter === f ? '#fff' : palette.text, fontSize: 13, textTransform: 'capitalize' }}>
                {f}
              </Text>
            </Pressable>
          ))}
        </View>
        {agentsLoading ? (
          <ActivityIndicator style={{ marginVertical: 16 }} />
        ) : (
          <FlatList
            scrollEnabled={false}
            data={filteredAgents}
            keyExtractor={(a) => a.id}
            ListEmptyComponent={<Text style={{ color: palette.icon }}>No agents match.</Text>}
            renderItem={({ item: a }) => (
              <View style={[styles.rowCard, { borderColor: palette.border, backgroundColor: palette.card }]}>
                <Text style={{ color: palette.text, fontWeight: '600' }}>{a.full_name || '—'}</Text>
                <Text style={{ color: palette.icon, marginTop: 4, fontSize: 13 }}>{a.brokerage || 'No brokerage'}</Text>
                <Text style={{ color: palette.icon, marginTop: 4, fontSize: 12, textTransform: 'capitalize' }}>
                  License: {a.license_status}
                  {a.license_state_issued ? ` · ${a.license_state_issued}` : ''}
                </Text>
              </View>
            )}
          />
        )}

        <Text style={[styles.h2, { color: palette.text, marginTop: 24 }]}>All listings</Text>
        <TextInput
          value={listingSearch}
          onChangeText={setListingSearch}
          placeholder="Search address, city, contact…"
          placeholderTextColor={palette.icon}
          style={[styles.search, { color: palette.text, borderColor: palette.border, backgroundColor: palette.card }]}
        />
        <View style={styles.chips}>
          {LISTING_FILTERS.map((f) => (
            <Pressable
              key={f}
              onPress={() => setListingStatusFilter(f)}
              style={[
                styles.chip,
                {
                  borderColor: palette.border,
                  backgroundColor: listingStatusFilter === f ? palette.primary : palette.card,
                },
              ]}>
              <Text
                style={{ color: listingStatusFilter === f ? '#fff' : palette.text, fontSize: 13, textTransform: 'capitalize' }}>
                {f}
              </Text>
            </Pressable>
          ))}
        </View>
        {listingsLoading ? (
          <ActivityIndicator style={{ marginVertical: 16 }} />
        ) : (
          <FlatList
            scrollEnabled={false}
            data={filteredListings}
            keyExtractor={(l) => l.id}
            ListEmptyComponent={<Text style={{ color: palette.icon }}>No listings match.</Text>}
            renderItem={({ item: l }) => (
              <Link href={`/listings/${l.id}` as never} asChild>
                <Pressable style={[styles.rowCard, { borderColor: palette.border, backgroundColor: palette.card }]}>
                  <Text style={{ color: palette.text, fontWeight: '600' }} numberOfLines={1}>
                    {l.address_line1}
                  </Text>
                  <Text style={{ color: palette.icon, marginTop: 4, fontSize: 13 }}>
                    {l.city}, {l.state} {l.zip} · {formatPrice(l.price)}
                  </Text>
                  <Text style={{ color: palette.icon, marginTop: 4, fontSize: 12 }}>
                    {l.is_fsbo ? 'FSBO' : 'Agent'} · {l.status} · {l.contactName || '—'}
                  </Text>
                </Pressable>
              </Link>
            )}
          />
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scroll: { padding: 16, paddingBottom: 48 },
  banner: { paddingVertical: 10, paddingHorizontal: 16, borderBottomWidth: 1 },
  bannerText: { fontSize: 13, textAlign: 'center' },
  navRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  h2: { fontSize: 20, fontWeight: '700', marginBottom: 12 },
  search: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 10 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
  rowCard: { padding: 12, borderRadius: 10, borderWidth: 1, marginBottom: 10 },
});
