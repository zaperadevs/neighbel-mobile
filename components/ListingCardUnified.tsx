import { useMemo, useState, type ReactNode } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { getHomeTypeLabel, getMultifamilyLabel } from '@/src/lib/listing-enums';

export type ListingCardPhoto = {
  signedUrl?: string;
  url?: string;
};

export type ListingCardData = {
  id: string;
  address_line1: string;
  city: string;
  state: string;
  zip: string;
  price: number;
  beds: number;
  baths: number;
  sqft: number;
  property_type?: string | null;
  status: string;
  photos?: ListingCardPhoto[];
  agentName?: string | null;
  agentUserId?: string | null;
  ownerUserId?: string | null;
  ownerName?: string;
  multifamily_total_units?: number | null;
  multifamily_sale_scope?: string | null;
  multifamily_unit_label?: string | null;
};

export type ListingCardUnifiedProps = {
  listing: ListingCardData;
  showStatus?: boolean;
  hideAttribution?: boolean;
  actions?: ReactNode;
  linkTo?: string;
  clickable?: boolean;
};

function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(price);
}

export function ListingCardUnified({
  listing,
  showStatus = false,
  hideAttribution = false,
  actions,
  linkTo,
  clickable = true,
}: ListingCardUnifiedProps) {
  const router = useRouter();
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const [currentIndex, setCurrentIndex] = useState(0);
  const destination = linkTo ?? `/listing/${listing.id}`;

  const imageUrls = useMemo(
    () => (listing.photos ?? []).map((p) => p.signedUrl || p.url).filter((p): p is string => Boolean(p)),
    [listing.photos],
  );
  const hasImages = imageUrls.length > 0;
  const currentImageUrl = hasImages ? imageUrls[currentIndex % imageUrls.length] : undefined;

  const propertyTypeLabel =
    listing.property_type === 'multi_family_2_4'
      ? getMultifamilyLabel({
          multifamily_total_units: listing.multifamily_total_units,
          multifamily_sale_scope: listing.multifamily_sale_scope,
          multifamily_unit_label: listing.multifamily_unit_label,
        })
      : listing.property_type
        ? getHomeTypeLabel(listing.property_type)
        : null;

  const statusLabel =
    listing.status === 'sold' ? 'Sold' : listing.status === 'inactive' ? 'Inactive' : null;

  const attribution = listing.ownerName
    ? `${listing.ownerName} (For Sale By Owner)`
    : listing.agentName ?? 'Listing Agent';

  return (
    <View style={{ gap: 8 }}>
      <Pressable
        disabled={!clickable}
        onPress={() => {
          if (clickable) router.push(destination as never);
        }}>
        <Card style={{ overflow: 'hidden', padding: 0 }}>
          <View style={styles.media}>
            {currentImageUrl ? (
              <Image source={{ uri: currentImageUrl }} style={StyleSheet.absoluteFill} contentFit="cover" />
            ) : (
              <View style={[StyleSheet.absoluteFill, styles.fallback]}>
                <Ionicons name="home-outline" size={36} color={palette.icon} />
              </View>
            )}
            <View style={styles.gradient} />
            <Text style={styles.price}>{formatPrice(listing.price)}</Text>
            {propertyTypeLabel ? (
              <View style={styles.typeBadge}>
                <Badge variant="secondary">{propertyTypeLabel}</Badge>
              </View>
            ) : null}
            {statusLabel ? (
              <View style={styles.statusBadge}>
                <Badge variant={listing.status === 'sold' ? 'secondary' : 'pending'}>{statusLabel}</Badge>
              </View>
            ) : null}
            {imageUrls.length > 1 ? (
              <>
                <View style={styles.leftArrow}>
                  <Button
                    variant="ghost"
                    size="icon"
                    onPress={(e) => {
                      e.stopPropagation?.();
                      setCurrentIndex((prev) => (prev === 0 ? imageUrls.length - 1 : prev - 1));
                    }}>
                    <Ionicons name="chevron-back" size={18} color={palette.text} />
                  </Button>
                </View>
                <View style={styles.rightArrow}>
                  <Button
                    variant="ghost"
                    size="icon"
                    onPress={(e) => {
                      e.stopPropagation?.();
                      setCurrentIndex((prev) => (prev + 1) % imageUrls.length);
                    }}>
                    <Ionicons name="chevron-forward" size={18} color={palette.text} />
                  </Button>
                </View>
                <View style={styles.dots}>
                  {imageUrls.map((_, idx) => (
                    <View key={idx} style={[styles.dot, idx === currentIndex ? styles.dotActive : null]} />
                  ))}
                </View>
              </>
            ) : null}
          </View>
          <CardContent style={styles.content}>
            <View style={styles.row}>
              <Ionicons name="location-outline" size={16} color={palette.icon} />
              <Text style={[styles.muted, { color: palette.icon }]} numberOfLines={1}>
                {listing.address_line1}, {listing.city}, {listing.state} {listing.zip}
              </Text>
            </View>
            <View style={styles.stats}>
              <Text style={{ color: palette.text }}>{listing.beds} beds</Text>
              <Text style={{ color: palette.text }}>{listing.baths} baths</Text>
              <Text style={{ color: palette.text }}>{listing.sqft.toLocaleString()} sqft</Text>
            </View>
            {!hideAttribution ? (
              <Text style={[styles.muted, { color: palette.icon }]}>
                Listed by <Text style={{ color: palette.text, fontWeight: '600' }}>{attribution}</Text>
              </Text>
            ) : null}
            {showStatus && statusLabel ? (
              <View style={{ marginTop: 6 }}>
                <Badge variant={listing.status === 'sold' ? 'secondary' : 'pending'}>{statusLabel}</Badge>
              </View>
            ) : null}
          </CardContent>
        </Card>
      </Pressable>
      {actions}
    </View>
  );
}

const styles = StyleSheet.create({
  media: { aspectRatio: 4 / 3, width: '100%', position: 'relative' },
  fallback: { alignItems: 'center', justifyContent: 'center' },
  gradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '50%',
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  price: {
    position: 'absolute',
    left: 12,
    bottom: 12,
    color: '#fff',
    fontWeight: '700',
    fontSize: 22,
  },
  typeBadge: { position: 'absolute', right: 12, top: 12 },
  statusBadge: { position: 'absolute', left: 12, top: 12 },
  leftArrow: { position: 'absolute', left: 8, top: '50%', marginTop: -18 },
  rightArrow: { position: 'absolute', right: 8, top: '50%', marginTop: -18 },
  dots: {
    position: 'absolute',
    bottom: 10,
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 5,
  },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.5)' },
  dotActive: { width: 14, borderRadius: 4, backgroundColor: '#fff' },
  content: { paddingTop: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  muted: { fontSize: 13, lineHeight: 18 },
  stats: { flexDirection: 'row', gap: 12, marginBottom: 8, flexWrap: 'wrap' },
});
