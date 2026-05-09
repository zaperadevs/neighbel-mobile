import type { ReactNode } from 'react';
import { StyleSheet, Text, View, type TextProps, type ViewProps } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export function Alert({
  style,
  children,
  variant = 'default',
  ...rest
}: ViewProps & { children?: ReactNode; variant?: 'default' | 'destructive' }) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const borderColor = variant === 'destructive' ? palette.destructive : palette.border;
  const backgroundColor =
    variant === 'destructive' ? `${palette.destructive}12` : palette.muted;
  return (
    <View
      style={[styles.box, { borderColor, backgroundColor }, style]}
      accessibilityRole="alert"
      {...rest}>
      {children}
    </View>
  );
}

export function AlertTitle({ style, ...rest }: TextProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  return <Text style={[styles.title, { color: palette.text }, style]} {...rest} />;
}

export function AlertDescription({ style, ...rest }: TextProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  return <Text style={[styles.desc, { color: palette.icon }, style]} {...rest} />;
}

const styles = StyleSheet.create({
  box: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
  },
  desc: {
    fontSize: 14,
    lineHeight: 20,
  },
});
