import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { Badge } from '@/components/ui/badge';

export type ConnectionBadgeProps = {
  status: string | undefined;
};

export function ConnectionBadge({ status }: ConnectionBadgeProps) {
  if (!status) return null;

  if (status === 'active') {
    return (
      <View style={styles.abs}>
        <Badge variant="secondary" style={styles.activeBadge}>
          <Ionicons name="checkmark-circle" size={12} color="#166534" />
          Connected
        </Badge>
      </View>
    );
  }

  if (status === 'pending') {
    return (
      <View style={styles.abs}>
        <Badge variant="secondary" style={styles.pendingBadge}>
          <Ionicons name="time-outline" size={12} color="#92400E" />
          Request pending
        </Badge>
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  abs: {
    position: 'absolute',
    right: 8,
    top: 8,
    zIndex: 2,
  },
  activeBadge: {
    backgroundColor: 'rgba(22,101,52,0.12)',
    borderColor: 'rgba(22,101,52,0.35)',
  },
  pendingBadge: {
    backgroundColor: 'rgba(245,158,11,0.15)',
    borderColor: 'rgba(245,158,11,0.4)',
  },
});
