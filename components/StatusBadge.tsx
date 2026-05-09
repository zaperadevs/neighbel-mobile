import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { Badge } from '@/components/ui/badge';

import type { ConnectionStatus, TourRequestStatus } from '@/src/lib/types';

export type StatusBadgeProps = {
  status:
    | TourRequestStatus
    | ConnectionStatus
    | 'withdrawn'
    | 'canceled'
    | 'pending_seller'
    | 'pending_agent'
    | 'feedback_needed'
    | 'completed';
  type?: 'tour' | 'connection';
};

type Config = {
  variant: 'pending' | 'approved' | 'declined' | 'secondary' | 'matched' | 'outline';
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
};

const CONFIGS: Record<string, Config> = {
  pending: { variant: 'pending', label: 'Pending', icon: 'time-outline' },
  approved: { variant: 'approved', label: 'Approved', icon: 'checkmark-circle-outline' },
  declined: { variant: 'declined', label: 'Declined', icon: 'close-circle-outline' },
  none: { variant: 'secondary', label: 'Not Connected', icon: 'people-outline' },
  matched: { variant: 'matched', label: 'Connected', icon: 'checkmark-circle-outline' },
  withdrawn: { variant: 'secondary', label: 'Withdrawn', icon: 'remove-circle-outline' },
  canceled: { variant: 'secondary', label: 'Canceled', icon: 'ban-outline' },
  pending_seller: { variant: 'pending', label: 'Pending Seller', icon: 'time-outline' },
  pending_agent: { variant: 'pending', label: 'Pending Agent', icon: 'time-outline' },
  feedback_needed: { variant: 'pending', label: 'Feedback Needed', icon: 'time-outline' },
  completed: { variant: 'approved', label: 'Completed', icon: 'checkmark-circle-outline' },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = CONFIGS[status] ?? CONFIGS.pending;

  return (
    <Badge variant={config.variant}>
      <View style={styles.row}>
        <Ionicons name={config.icon} size={14} style={styles.icon} />
        {config.label}
      </View>
    </Badge>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  icon: {
    marginTop: 1,
  },
});
