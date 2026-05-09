import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

import { Badge } from '@/components/ui/badge';

export type RepresentationStatusBadgeProps = {
  status: string;
  defaultReason?: string | null;
};

type Config = {
  label: string;
  variant: 'approved' | 'pending' | 'secondary' | 'outline';
  icon: keyof typeof Ionicons.glyphMap;
};

const STATUS_CONFIG: Record<string, Config> = {
  default: { label: 'Default Public Version', variant: 'approved', icon: 'ribbon-outline' },
  active: { label: 'Active Representative', variant: 'outline', icon: 'checkmark-circle-outline' },
  pending_review: { label: 'Pending Review', variant: 'pending', icon: 'time-outline' },
  superseded: { label: 'Superseded as Default', variant: 'secondary', icon: 'arrow-down-outline' },
};

export function RepresentationStatusBadge({ status }: RepresentationStatusBadgeProps) {
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.active;

  return (
    <Badge variant={config.variant}>
      <View style={styles.row}>
        <Ionicons name={config.icon} size={13} style={styles.icon} />
        {config.label}
      </View>
    </Badge>
  );
}

export function RepresentationHelperText({ status }: { status: string }) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  if (status === 'active') {
    return (
      <Text style={[styles.help, { color: palette.icon }]}>
        Your representation is active. Buyers can still choose you for tours and connections. Another approved version is
        currently shown by default.
      </Text>
    );
  }

  if (status === 'default') {
    return (
      <Text style={[styles.help, { color: palette.icon }]}>
        Your listing is the current default public version for this property. Default visibility is determined by listing
        completeness, data accuracy, and verification status.
      </Text>
    );
  }

  if (status === 'pending_review') {
    return (
      <Text style={[styles.help, { color: palette.icon }]}>
        Your representation is pending review. Being the default public version and being eligible to represent the home are
        different things.
      </Text>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  icon: { marginTop: 1 },
  help: {
    fontSize: 12,
    lineHeight: 17,
  },
});
