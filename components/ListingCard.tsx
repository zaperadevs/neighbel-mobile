import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';

import { getListingImage } from '@/src/lib/images';
import { formatPrice } from '@/src/lib/mock-data';
import { getHomeTypeLabel } from '@/src/lib/listing-enums';
import type { Listing } from '@/src/lib/types';

export type ListingCardProps = {
  listing: Listing;
  agentName?: string;
};

export function ListingCard({ listing, agentName }: ListingCardProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const uri = getListingImage(listing.id);

  return (
    <Link href={`/listing/${listing.id}` as never} asChild>
      <Pressable>
        <Card style={styles.card}>
        <View style={styles.media}>
          <Image source={{ uri }} style={StyleSheet.absoluteFill} contentFit="cover" />
          <View style={styles.gradient} />
          <Text style={styles.price}>{formatPrice(listing.price)}</Text>
          {listing.propertyType ? (
            <View style={styles.badgeWrap}>
              <Badge variant="secondary" style={{ backgroundColor: 'rgba(255,255,255,0.92)' }}>
                <Text style={{ color: palette.text, fontSize: 12 }}>{getHomeTypeLabel(listing.propertyType)}</Text>
              </Badge>
            </View>
          ) : null}
        </View>
        <CardContent style={styles.content}>
          <View style={styles.row}>
            <Ionicons name="location-outline" size={16} color={palette.icon} />
            <Text style={[styles.muted, { color: palette.icon }]} numberOfLines={1}>
              {listing.address}, {listing.city}, {listing.state} {listing.zipCode}
            </Text>
          </View>
          <View style={styles.stats}>
            <View style={styles.stat}>
              <Ionicons name="bed-outline" size={16} color={palette.icon} />
              <Text style={{ color: palette.text }}>{listing.beds} beds</Text>
            </View>
            <View style={styles.stat}>
              <Ionicons name="water-outline" size={16} color={palette.icon} />
              <Text style={{ color: palette.text }}>{listing.baths} baths</Text>
            </View>
            <View style={styles.stat}>
              <Ionicons name="resize-outline" size={16} color={palette.icon} />
              <Text style={{ color: palette.text }}>{listing.sqft.toLocaleString()} sqft</Text>
            </View>
          </View>
          {agentName ? (
            <Text style={[styles.agent, { color: palette.icon }]}>
              Listed by <Text style={{ fontWeight: '600', color: palette.text }}>{agentName}</Text>
            </Text>
          ) : null}
        </CardContent>
        </Card>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
    padding: 0,
  },
  media: {
    aspectRatio: 4 / 3,
    width: '100%',
    position: 'relative',
  },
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
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  badgeWrap: {
    position: 'absolute',
    right: 12,
    top: 12,
  },
  content: {
    paddingTop: 14,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  muted: {
    flex: 1,
    fontSize: 14,
  },
  stats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    marginBottom: 8,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    fontSize: 14,
  },
  agent: {
    fontSize: 12,
  },
});
