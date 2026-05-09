import { StyleSheet, Text, type TextProps } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export type LabelProps = TextProps & {
  /** Marks label as required for accessibility copy. */
  required?: boolean;
};

export function Label({ style, required, children, ...props }: LabelProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  return (
    <Text
      accessibilityLabel={required ? `${children} (required)` : undefined}
      style={[styles.label, { color: palette.text }, style]}
      {...props}>
      {children}
      {required ? <Text style={{ color: palette.destructive }}> *</Text> : null}
    </Text>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 6,
  },
});
