import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View, type ViewProps } from 'react-native';

import { Badge } from '@/components/ui/badge';

export type LicenseStatus = 'unverified' | 'pending' | 'verified' | 'rejected';

export type LicenseStatusBadgeProps = ViewProps & {
  status: LicenseStatus;
  size?: 'sm' | 'default';
};

type Config = {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  variant: 'secondary' | 'pending' | 'approved' | 'declined';
};

const CONFIGS: Record<LicenseStatus, Config> = {
  unverified: { icon: 'help-circle-outline', label: 'Unverified', variant: 'secondary' },
  pending: { icon: 'time-outline', label: 'Pending', variant: 'pending' },
  verified: { icon: 'shield-checkmark', label: 'Verified', variant: 'approved' },
  rejected: { icon: 'shield-outline', label: 'Rejected', variant: 'declined' },
};

export function LicenseStatusBadge({ status, size = 'default', style, ...rest }: LicenseStatusBadgeProps) {
  const config = CONFIGS[status];
  const iconSize = size === 'sm' ? 11 : 13;

  return (
    <Badge variant={config.variant} style={[size === 'sm' && styles.sm, style]} {...rest}>
      <View style={styles.row}>
        <Ionicons name={config.icon} size={iconSize} style={styles.icon} />
        {config.label}
      </View>
    </Badge>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  icon: {
    marginTop: 1,
  },
  sm: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
});
