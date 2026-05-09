import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { LicenseVerifiedBadge } from '@/components/LicenseVerifiedBadge';
import { UserAvatar } from '@/components/UserAvatar';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export type SearchableAgent = {
  id: string;
  full_name: string;
  avatar_url: string | null;
  license_status: string;
  service_areas: string | null;
};

export function AgentSearchResult({ agent }: { agent: SearchableAgent }) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const isVerified = agent.license_status === 'verified';

  return (
    <Link href={`/agent/${agent.id}` as never} asChild>
      <Pressable>
        <Card style={styles.card}>
          <UserAvatar name={agent.full_name} avatarUrl={agent.avatar_url ?? undefined} size="md" />
          <View style={styles.meta}>
            <Text style={{ color: palette.text, fontWeight: '600' }} numberOfLines={1}>
              {agent.full_name}
            </Text>
            {agent.service_areas ? (
              <Text style={{ color: palette.icon, fontSize: 13 }} numberOfLines={1}>
                {agent.service_areas}
              </Text>
            ) : null}
          </View>
          {isVerified ? (
            <LicenseVerifiedBadge size="sm" />
          ) : (
            <Badge variant="outline">
              <Ionicons name="warning-outline" size={12} color={palette.warning} />
              Not verified
            </Badge>
          )}
        </Card>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  meta: { flex: 1, minWidth: 0 },
});
