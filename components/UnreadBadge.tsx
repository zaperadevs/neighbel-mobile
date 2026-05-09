import { StyleSheet, Text, View, type ViewProps } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export type UnreadBadgeProps = ViewProps & {
  count: number;
};

export function UnreadBadge({ count, style, ...rest }: UnreadBadgeProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  if (count <= 0) return null;

  const compact = count <= 9;
  const label = count > 99 ? '99+' : String(count);

  return (
    <View
      style={[
        styles.badge,
        compact ? styles.badgeSm : styles.badgeMd,
        { backgroundColor: palette.destructive },
        style,
      ]}
      {...rest}>
      <Text style={[styles.text, compact ? styles.textSm : styles.textMd, { color: '#FFFFFF' }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    minWidth: 16,
    paddingHorizontal: 4,
  },
  badgeSm: {
    width: 16,
    height: 16,
  },
  badgeMd: {
    minHeight: 20,
    paddingHorizontal: 4,
  },
  text: {
    fontWeight: '600',
  },
  textSm: {
    fontSize: 10,
  },
  textMd: {
    fontSize: 10,
  },
});
