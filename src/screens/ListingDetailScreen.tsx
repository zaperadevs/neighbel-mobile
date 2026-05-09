import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Link, useRouter } from 'expo-router';

import { FavoriteButton } from '@/components/FavoriteButton';
import { NavHeader } from '@/components/NavHeader';
import { RequestTourModal } from '@/components/RequestTourModal';
import { Button } from '@/components/ui/button';
import { Colors } from '@/constants/theme';
import { useSavedListingsContext } from '@/contexts/SavedListingsContext';
import { useAuth } from '@/contexts/AuthContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { usePublicListing } from '@/hooks/usePublicListing';
import { useSubmitTourRequest } from '@/hooks/useSubmitTourRequest';
import { formatPrice } from '@/src/lib/format-price';

const { width: SCREEN_W } = Dimensions.get('window');

function formatPriceLocal(price: number) {
  return formatPrice(price);
}

type Props = { listingId: string | undefined };

export function ListingDetailScreen({ listingId }: Props) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { profile, isAdmin, user, isEmailVerified } = useAuth();
  const { listing, photos, isLoading, error } = usePublicListing(listingId);
  const { isSaved, toggleSave, isBuyer } = useSavedListingsContext();
  const submitTour = useSubmitTourRequest();
  const [tourOpen, setTourOpen] = useState(false);

  const navRole = profile?.role ?? null;
  const sellerType = profile?.seller_type === 'for_sale_by_owner' ? 'for_sale_by_owner' : profile?.seller_type ?? null;

  const attribution = useMemo(() => {
    if (!listing) return null;
    if (listing.agent_user_id) {
      return { href: `/agent/${listing.agent_user_id}` as const, label: 'View listing agent' };
    }
    if (listing.is_fsbo && listing.owner_user_id) {
      return { href: `/owner/${listing.owner_user_id}` as const, label: 'View seller' };
    }
    return null;
  }, [listing]);

  const tourModalListing = useMemo(() => {
    if (!listing) return null;
    return {
      id: listing.id,
      address: listing.address_line1,
      city: listing.city,
      state: listing.state,
      zipCode: listing.zip,
      price: listing.price,
    };
  }, [listing]);

  const saved = listing ? isSaved(listing.id) : false;

  if (isLoading) {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        <NavHeader userRole={navRole} sellerType={sellerType} isAdmin={isAdmin} />
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error || !listing) {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        <NavHeader userRole={navRole} sellerType={sellerType} isAdmin={isAdmin} />
        <Text style={{ color: palette.destructive }}>Listing not found.</Text>
        <Button title="Back" variant="outline" onPress={() => router.back()} />
      </View>
    );
  }

  const showTourCta = profile?.role === 'buyer' && user && (listing.agent_user_id || listing.is_fsbo);

  return (
    <View style={[styles.root, { paddingTop: insets.top, backgroundColor: palette.background }]}>
      <NavHeader userRole={navRole} sellerType={sellerType} isAdmin={isAdmin} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.heroWrap}>
          <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
            {photos.length ? (
              photos.map((uri) => (
                <Image key={uri} source={{ uri }} style={{ width: SCREEN_W, height: 260 }} contentFit="cover" />
              ))
            ) : (
              <View style={[styles.heroPlaceholder, { width: SCREEN_W, backgroundColor: palette.border }]} />
            )}
          </ScrollView>
          {isBuyer ? (
            <View style={styles.favCorner}>
              <FavoriteButton isSaved={saved} onPress={() => void toggleSave(listing.id)} />
            </View>
          ) : null}
        </View>

        <Text style={[styles.price, { color: palette.text }]}>{formatPriceLocal(listing.price)}</Text>
        <Text style={[styles.addr, { color: palette.text }]}>
          {listing.address_line1}, {listing.city}, {listing.state} {listing.zip}
        </Text>
        <Text style={[styles.meta, { color: palette.icon }]}>
          {listing.beds} bd · {listing.baths} ba · {listing.sqft} sqft
          {listing.property_type ? ` · ${listing.property_type}` : ''}
        </Text>

        {listing.description ? (
          <Text style={[styles.desc, { color: palette.text }]}>{listing.description}</Text>
        ) : null}

        {attribution ? (
          <Link href={attribution.href as never} style={styles.link}>
            <Text style={{ color: palette.primary, fontWeight: '600' }}>{attribution.label}</Text>
          </Link>
        ) : null}

        {showTourCta ? (
          <View style={styles.ctaRow}>
            <Button
              title={isEmailVerified ? 'Request a tour' : 'Request a tour (verify email)'}
              variant="hero"
              onPress={() => setTourOpen(true)}
            />
          </View>
        ) : null}

        {(profile?.role === 'agent' && listing.agent_user_id === user?.id) ||
        (profile?.role === 'seller' &&
          (listing.owner_user_id === user?.id || listing.seller_user_id === user?.id)) ? (
          <View style={styles.ctaRow}>
            <Link href={`/listings/${listing.id}/edit` as never} asChild>
              <Pressable>
                <Button title="Edit listing" variant="outline" />
              </Pressable>
            </Link>
          </View>
        ) : null}
      </ScrollView>

      <RequestTourModal
        listing={tourModalListing}
        open={tourOpen}
        onOpenChange={setTourOpen}
        onSubmit={async (payload) => {
          await submitTour(listing, null, payload);
          setTourOpen(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  scroll: { paddingBottom: 40 },
  heroWrap: { position: 'relative' },
  heroPlaceholder: { height: 260 },
  favCorner: { position: 'absolute', top: 12, right: 12 },
  price: { fontSize: 24, fontWeight: '700', marginTop: 16, paddingHorizontal: 16 },
  addr: { fontSize: 17, fontWeight: '600', marginTop: 4, paddingHorizontal: 16 },
  meta: { fontSize: 15, marginTop: 6, paddingHorizontal: 16 },
  desc: { fontSize: 15, lineHeight: 22, marginTop: 16, paddingHorizontal: 16 },
  link: { marginTop: 20, paddingHorizontal: 16 },
  ctaRow: { paddingHorizontal: 16, marginTop: 20 },
});
