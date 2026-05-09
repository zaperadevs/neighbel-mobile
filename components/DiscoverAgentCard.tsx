import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { UserAvatar } from '@/components/UserAvatar';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export type DiscoverAgent = {
  id: string;
  name: string;
  avatar?: string;
  serviceAreas: string[];
  license_status: string;
};

export type DiscoverAgentCardProps = {
  agent: DiscoverAgent;
};

export function DiscoverAgentCard({ agent }: DiscoverAgentCardProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const isVerified = agent.license_status === 'verified';

  return (
    <Link href={`/agent/${agent.id}` as never} asChild>
      <Pressable>
        <Card style={styles.card}>
          <UserAvatar name={agent.name} avatarUrl={agent.avatar} size="md" />
          <View style={styles.meta}>
            <Text style={{ color: palette.text, fontWeight: '600' }} numberOfLines={1}>
              {agent.name}
            </Text>
            {agent.serviceAreas.length > 0 ? (
              <Text style={{ color: palette.icon, fontSize: 13 }} numberOfLines={1}>
                {agent.serviceAreas.join(', ')}
              </Text>
            ) : null}
          </View>
          <Badge variant="outline">
            <Ionicons name={isVerified ? 'shield-checkmark' : 'warning-outline'} size={12} color={isVerified ? palette.success : palette.warning} />
            {isVerified ? 'Verified' : 'Unverified'}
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
