import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Link, useRouter } from 'expo-router';

import { LicenseStatusBadge } from '@/components/LicenseStatusBadge';
import { NavHeader } from '@/components/NavHeader';
import { Button } from '@/components/ui/button';
import { Colors } from '@/constants/theme';
import { useAgentLicenseStatus } from '@/hooks/useAgentLicenseStatus';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { formatListingPrice, useMyListings } from '@/hooks/useListings';

import { AgentDashboardAgentExtras } from '@/src/screens/AgentDashboardAgentExtras';

type Variant = 'agent' | 'owner';

export function AgentDashboardScreen({ variant }: { variant: Variant }) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { listings, isLoading, error, refetch } = useMyListings();
  const { licenseStatus, isLoading: licLoading } = useAgentLicenseStatus();

  const isOwner = variant === 'owner';
  const navRole = isOwner ? 'seller' : 'agent';

  const header = (
    <>
      <View style={styles.header}>
        <Text style={[styles.title, { color: palette.text }]}>{isOwner ? 'Owner workspace' : 'Agent workspace'}</Text>
        {!isOwner ? (
          <View style={styles.licRow}>
            <Text style={{ color: palette.icon }}>License: </Text>
            {licLoading ? <ActivityIndicator /> : <LicenseStatusBadge status={licenseStatus} />}
          </View>
        ) : null}

        <View style={styles.actions}>
          <Link href="/listings/new" asChild>
            <Button title="New listing" variant="hero" />
          </Link>
          {!isOwner ? (
            <Link href="/seller/listings" asChild>
              <Button title="All my listings" variant="outline" />
            </Link>
          ) : null}
          <Link href="/discover" asChild>
            <Button title="Discover" variant="outline" />
          </Link>
          <Link href={isOwner ? '/owner/messages' : '/agent/messages'} asChild>
            <Button title="Messages" variant="outline" />
          </Link>
        </View>
      </View>
      {!isOwner ? <AgentDashboardAgentExtras listingIds={listings.map((l) => l.id)} /> : null}
      <Text style={[styles.section, { color: palette.text }]}>Your listings</Text>
    </>
  );

  return (
    <View style={[styles.root, { paddingTop: insets.top, backgroundColor: palette.background }]}>
      <NavHeader userRole={navRole} sellerType={isOwner ? 'for_sale_by_owner' : null} />
      {error ? (
        <Text style={{ color: palette.destructive, padding: 16 }}>{error}</Text>
      ) : null}
      <FlatList
        data={listings}
        keyExtractor={(item) => item.id}
        onRefresh={() => void refetch()}
        refreshing={isLoading}
        contentContainerStyle={styles.list}
        ListHeaderComponent={header}
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator style={{ marginTop: 16 }} />
          ) : (
            <Text style={{ color: palette.icon, padding: 16 }}>No listings yet. Create one to get started.</Text>
          )
        }
        renderItem={({ item }) => {
          const thumb = item.photos?.[0]?.signedUrl;
          return (
            <Pressable
              onPress={() => router.push(`/listings/${item.id}` as never)}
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
                <Text style={{ color: palette.icon, marginTop: 6, textTransform: 'capitalize' }}>{item.status}</Text>
                <Pressable onPress={() => router.push(`/listings/${item.id}/edit` as never)} style={{ marginTop: 8 }}>
                  <Text style={{ color: palette.primary, fontWeight: '600' }}>Edit</Text>
                </Pressable>
              </View>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { padding: 16, gap: 12 },
  title: { fontSize: 24, fontWeight: '700' },
  licRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  actions: { gap: 10, marginTop: 8 },
  section: { fontSize: 18, fontWeight: '600', paddingHorizontal: 16, marginTop: 8, marginBottom: 4 },
  list: { padding: 12, paddingBottom: 40, gap: 12 },
  card: { flexDirection: 'row', borderRadius: 12, borderWidth: 1, overflow: 'hidden' },
  thumb: { width: 96, height: 96 },
});
