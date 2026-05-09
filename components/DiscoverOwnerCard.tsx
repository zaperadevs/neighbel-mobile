import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { UserAvatar } from '@/components/UserAvatar';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export type DiscoverableOwner = {
  id: string;
  full_name: string;
  avatar_url: string | null;
  active_listings_count?: number;
};

export function DiscoverOwnerCard({ owner }: { owner: DiscoverableOwner }) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  return (
    <Link href={`/owner/${owner.id}` as never} asChild>
      <Pressable>
        <Card style={styles.card}>
          <UserAvatar name={owner.full_name} avatarUrl={owner.avatar_url ?? undefined} size="md" />
          <View style={styles.meta}>
            <Text style={{ color: palette.text, fontWeight: '600' }} numberOfLines={1}>
              {owner.full_name}
            </Text>
            {owner.active_listings_count ? (
              <Text style={{ color: palette.icon, fontSize: 13 }} numberOfLines={1}>
                {owner.active_listings_count} active {owner.active_listings_count === 1 ? 'listing' : 'listings'}
              </Text>
            ) : null}
          </View>
          <Badge variant="outline">
            <Ionicons name="home-outline" size={12} color={palette.icon} />
            FSBO
          </Badge>
        </Card>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  meta: { flex: 1, minWidth: 0 },
});
