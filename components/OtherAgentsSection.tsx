import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { UserAvatar } from '@/components/UserAvatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export type OtherAgent = {
  id: string;
  agent_user_id: string;
  full_name: string | null;
  avatar_url: string | null;
  brokerage: string | null;
  license_status: string | null;
};

export type OtherAgentsSectionProps = {
  canonicalPropertyId: string | null;
  currentListingId: string;
  onSelectAgent?: (listingId: string) => void;
  agents?: OtherAgent[];
  isLoading?: boolean;
};

export function OtherAgentsSection({ agents = [], isLoading = false }: OtherAgentsSectionProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  if (isLoading || agents.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <Text style={{ fontSize: 16, fontWeight: '600', color: palette.text }}>Other available agents for this home</Text>
      </CardHeader>
      <CardContent style={{ gap: 10 }}>
        {agents.map((agent) => (
          <View key={agent.id} style={[styles.row, { borderColor: palette.border }]}>
            <UserAvatar name={agent.full_name || 'Agent'} avatarUrl={agent.avatar_url ?? undefined} size="md" />
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={{ color: palette.text, fontWeight: '600' }} numberOfLines={1}>
                {agent.full_name || 'Agent'}
              </Text>
              <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                {agent.brokerage ? (
                  <Text style={{ color: palette.icon, fontSize: 12 }} numberOfLines={1}>
                    {agent.brokerage}
                  </Text>
                ) : null}
                {agent.license_status === 'verified' ? <Badge variant="approved">Verified</Badge> : null}
              </View>
            </View>
            <Link href={`/agent/${agent.agent_user_id}` as never} asChild>
              <Pressable>
                <Button variant="outline" size="sm" title="View" />
              </Pressable>
            </Link>
          </View>
        ))}
      </CardContent>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderRadius: 10, padding: 10 },
});
