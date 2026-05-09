import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View, type ViewProps } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export type LicenseVerifiedBadgeProps = ViewProps & {
  size?: 'sm' | 'default';
};

export function LicenseVerifiedBadge({ size = 'default', style, ...rest }: LicenseVerifiedBadgeProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const iconSize = size === 'sm' ? 14 : 18;
  const fontSize = size === 'sm' ? 12 : 14;

  return (
    <View style={[styles.row, style]} {...rest}>
      <Ionicons name="shield-checkmark" size={iconSize} color={palette.success} />
      <Text style={[styles.label, { color: palette.success, fontSize }]}>License Verified</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  label: {
    fontWeight: '600',
  },
});
