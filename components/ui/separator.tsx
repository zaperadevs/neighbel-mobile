import { StyleSheet, View, type ViewProps } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export type SeparatorProps = ViewProps & {
  orientation?: 'horizontal' | 'vertical';
};

export function Separator({ orientation = 'horizontal', style, ...rest }: SeparatorProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  return (
    <View
      style={[
        orientation === 'horizontal' ? styles.h : styles.v,
        { backgroundColor: palette.border },
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  h: {
    height: StyleSheet.hairlineWidth,
    width: '100%',
  },
  v: {
    width: StyleSheet.hairlineWidth,
    alignSelf: 'stretch',
  },
});
