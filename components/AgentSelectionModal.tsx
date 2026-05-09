import { useState } from 'react';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export type EligibleAgent = {
  listingId: string;
  agentUserId: string;
  fullName: string | null;
  avatarUrl: string | null;
  brokerage: string | null;
  bio: string | null;
  licenseStatus: string | null;
};

export type AgentSelectionModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  agents: EligibleAgent[];
  actionLabel: string;
  onSelect: (agent: EligibleAgent) => void;
};

export function AgentSelectionModal({
  open,
  onOpenChange,
  agents,
  actionLabel,
  onSelect,
}: AgentSelectionModalProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleContinue = () => {
    const agent = agents.find((a) => a.agentUserId === selectedId);
    if (agent) {
      onSelect(agent);
      setSelectedId(null);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        onOpenChange(v);
        if (!v) setSelectedId(null);
      }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle style={{ fontSize: 20 }}>Choose an Agent</DialogTitle>
          <DialogDescription>
            Multiple agents represent this property. Select who you would like to work with.
          </DialogDescription>
        </DialogHeader>

        <ScrollView style={styles.list} contentContainerStyle={{ gap: 8 }}>
          {agents.map((agent) => {
            const sel = selectedId === agent.agentUserId;
            return (
              <Pressable
                key={agent.agentUserId}
                onPress={() => setSelectedId(agent.agentUserId)}
                style={[
                  styles.card,
                  {
                    borderColor: sel ? palette.primary : palette.border,
                    backgroundColor: sel ? `${palette.primary}10` : scheme === 'light' ? '#FFFFFF' : palette.card,
                  },
                ]}>
                <View style={[styles.avatar, { backgroundColor: `${palette.primary}18` }]}>
                  {agent.avatarUrl ? (
                    <Image source={{ uri: agent.avatarUrl }} style={styles.avatarImg} contentFit="cover" />
                  ) : (
                    <Ionicons name="person" size={22} color={palette.primary} />
                  )}
                </View>
                <View style={styles.meta}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <Text style={[styles.name, { color: palette.text }]} numberOfLines={1}>
                      {agent.fullName || 'Agent'}
                    </Text>
                    {agent.licenseStatus === 'verified' ? (
                      <Badge variant="outline">
                        <Ionicons name="shield-checkmark" size={12} color={palette.success} />
                        Verified
                      </Badge>
                    ) : null}
                  </View>
                  {agent.brokerage ? (
                    <Text style={[styles.small, { color: palette.icon }]} numberOfLines={1}>
                      {agent.brokerage}
                    </Text>
                  ) : null}
                  {agent.bio ? (
                    <Text style={[styles.small, { color: palette.icon }]} numberOfLines={2}>
                      {agent.bio}
                    </Text>
                  ) : null}
                </View>
              </Pressable>
            );
          })}
        </ScrollView>

        <DialogFooter style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
          <Button variant="outline" onPress={() => onOpenChange(false)} title="Cancel" />
          <Button variant="hero" disabled={!selectedId} onPress={handleContinue} title={actionLabel} />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

const styles = StyleSheet.create({
  list: { maxHeight: 360 },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImg: { width: '100%', height: '100%' },
  meta: { flex: 1, minWidth: 0, gap: 4 },
  name: { fontSize: 14, fontWeight: '600', flex: 1 },
  small: { fontSize: 12, lineHeight: 16 },
});
