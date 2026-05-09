import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { NavHeader } from '@/components/NavHeader';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { formatListingPrice, useMyListings } from '@/hooks/useListings';
import { Image } from 'expo-image';

export default function SellerListingsScreen() {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { profile } = useAuth();
  const { listings, isLoading, error } = useMyListings();

  const fsbo = profile?.seller_type === 'for_sale_by_owner';

  return (
    <View style={[styles.root, { paddingTop: insets.top, backgroundColor: palette.background }]}>
      <NavHeader userRole="seller" sellerType={fsbo ? 'for_sale_by_owner' : 'listing_agent'} />
      {isLoading ? (
        <ActivityIndicator style={{ marginTop: 24 }} />
      ) : error ? (
        <Text style={{ color: palette.destructive, padding: 16 }}>{error}</Text>
      ) : (
        <FlatList
          data={listings}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={{ color: palette.icon, padding: 16 }}>No listings yet.</Text>}
          renderItem={({ item }) => {
            const thumb = item.photos?.[0]?.signedUrl;
            return (
              <Pressable
                onPress={() => router.push(`/seller/listings/${item.id}` as never)}
                style={[styles.card, { borderColor: palette.border, backgroundColor: palette.card }]}>
                {thumb ? (
                  <Image source={{ uri: thumb }} style={styles.thumb} contentFit="cover" />
                ) : (
                  <View style={[styles.thumb, { backgroundColor: palette.border }]} />
                )}
                <View style={{ flex: 1, padding: 12 }}>
                  <Text style={{ color: palette.text, fontWeight: '600' }} numberOfLines={1}>
                    {item.address_line1}
                  </Text>
                  <Text style={{ color: palette.icon, marginTop: 4 }}>
                    {item.city}, {item.state} · {formatListingPrice(item.price)}
                  </Text>
                  <Text style={{ color: palette.icon, marginTop: 4, textTransform: 'capitalize' }}>{item.status}</Text>
                </View>
              </Pressable>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  list: { padding: 12, gap: 12, paddingBottom: 32 },
  card: { flexDirection: 'row', borderRadius: 12, borderWidth: 1, overflow: 'hidden' },
  thumb: { width: 100, height: 100 },
});
