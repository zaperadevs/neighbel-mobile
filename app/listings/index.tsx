import { useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NavHeader } from '@/components/NavHeader';
import { RealListingCard } from '@/components/RealListingCard';
import { Input } from '@/components/ui/input';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useDiscoverListings } from '@/hooks/useDiscoverListings';

export default function PublicListingsScreen() {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const insets = useSafeAreaInsets();
  const { profile, isAdmin } = useAuth();
  const [q, setQ] = useState('');
  const { listings, isLoading, error } = useDiscoverListings({ searchQuery: q });

  const navRole = profile?.role ?? null;
  const sellerType = profile?.seller_type === 'for_sale_by_owner' ? 'for_sale_by_owner' : profile?.seller_type ?? null;

  return (
    <View style={[styles.root, { paddingTop: insets.top, backgroundColor: palette.background }]}>
      <NavHeader userRole={navRole} sellerType={sellerType} isAdmin={isAdmin} />
      <View style={styles.search}>
        <Input value={q} onChangeText={setQ} placeholder="Search by city, address, ZIP…" />
      </View>
      {isLoading ? (
        <ActivityIndicator style={{ marginTop: 24 }} />
      ) : error ? (
        <Text style={{ color: palette.destructive, padding: 16 }}>{error.message}</Text>
      ) : (
        <FlatList
          data={listings}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={{ color: palette.icon, padding: 16 }}>No listings match.</Text>}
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
                photos: item.photos,
                status: item.status,
                multifamily_total_units: item.multifamily_total_units,
                multifamily_sale_scope: item.multifamily_sale_scope,
                multifamily_unit_label: item.multifamily_unit_label,
                agent: item.agent ? { id: item.agent.id, full_name: item.agent.full_name } : null,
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
  search: { paddingHorizontal: 16, paddingBottom: 8 },
  list: { paddingHorizontal: 12, paddingBottom: 32, gap: 12 },
});
