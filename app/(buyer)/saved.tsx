import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NavHeader } from '@/components/NavHeader';
import { RealListingCard } from '@/components/RealListingCard';
import { Colors } from '@/constants/theme';
import { useSavedListingsContext } from '@/contexts/SavedListingsContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { supabase } from '@/src/integrations/supabase/client';
import { getListingPhotoPublicUrl } from '@/src/integrations/supabase/storage/listing-photo-url';

type Row = {
  id: string;
  address_line1: string;
  city: string;
  state: string;
  zip: string;
  price: number;
  beds: number;
  baths: number;
  sqft: number;
  property_type: string | null;
  status: string;
  agent_user_id: string | null;
  is_fsbo: boolean;
  multifamily_total_units: number | null;
  multifamily_sale_scope: string | null;
  multifamily_unit_label: string | null;
};

export default function SavedListingsScreen() {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const insets = useSafeAreaInsets();
  const { savedIds } = useSavedListingsContext();
  const [rows, setRows] = useState<Row[]>([]);
  const [photosById, setPhotosById] = useState<Record<string, string[]>>({});
  const [agents, setAgents] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const ids = Array.from(savedIds);
    if (ids.length === 0) {
      setRows([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    void (async () => {
      const { data: listingsData } = await supabase.from('listings').select('*').in('id', ids);
      if (!listingsData?.length) {
        setRows([]);
        setLoading(false);
        return;
      }
      const agentIds = [...new Set(listingsData.map((l) => l.agent_user_id).filter(Boolean))] as string[];
      const agentNames: Record<string, string> = {};
      if (agentIds.length) {
        const { data: profs } = await supabase.from('profiles').select('id, full_name').in('id', agentIds);
        profs?.forEach((p) => {
          agentNames[p.id] = p.full_name || 'Agent';
        });
      }
      setAgents(agentNames);

      const { data: photoRows } = await supabase
        .from('listing_photos')
        .select('listing_id, storage_path, sort_order')
        .in('listing_id', ids)
        .order('sort_order', { ascending: true });
      const map: Record<string, string[]> = {};
      photoRows?.forEach((ph) => {
        const url = getListingPhotoPublicUrl(supabase, ph.storage_path);
        if (!map[ph.listing_id]) map[ph.listing_id] = [];
        map[ph.listing_id].push(url);
      });
      setPhotosById(map);
      setRows(listingsData as Row[]);
      setLoading(false);
    })();
  }, [savedIds]);

  return (
    <View style={[styles.root, { paddingTop: insets.top, backgroundColor: palette.background }]}>
      <NavHeader userRole="buyer" />
      {loading ? (
        <ActivityIndicator style={{ marginTop: 24 }} />
      ) : rows.length === 0 ? (
        <Text style={{ color: palette.icon, padding: 20 }}>No saved listings yet.</Text>
      ) : (
        <FlatList
          data={rows}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <RealListingCard
              listing={{
                id: item.id,
                address_line1: item.address_line1,
                city: item.city,
                state: item.state,
                zip: item.zip,
                price: item.price,
                beds: item.beds,
                baths: item.baths,
                sqft: item.sqft,
                property_type: item.property_type,
                photos: photosById[item.id] || [],
                status: item.status,
                multifamily_total_units: item.multifamily_total_units,
                multifamily_sale_scope: item.multifamily_sale_scope,
                multifamily_unit_label: item.multifamily_unit_label,
                agent: item.agent_user_id
                  ? { id: item.agent_user_id, full_name: agents[item.agent_user_id] ?? null }
                  : null,
              }}
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  list: { paddingHorizontal: 12, paddingBottom: 32, gap: 12 },
});
