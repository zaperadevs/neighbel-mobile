import { StyleSheet, View, type ViewProps } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export function Progress({ style, value = 0, ...rest }: ViewProps & { value?: number }) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const pct = Math.min(100, Math.max(0, value));

  return (
    <View style={[styles.track, { backgroundColor: palette.muted }, style]} {...rest}>
      <View style={[styles.fill, { width: `${pct}%`, backgroundColor: palette.primary }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    width: '100%',
  },
  fill: {
    height: '100%',
    borderRadius: 4,
  },
});
