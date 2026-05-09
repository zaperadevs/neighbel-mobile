import type { ReactNode } from 'react';
import { StyleSheet, Text, View, type TextProps, type ViewProps } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export function Table({ style, children, ...rest }: ViewProps & { children?: ReactNode }) {
  return (
    <View style={style} {...rest}>
      {children}
    </View>
  );
}

export function TableHeader({ style, children, ...rest }: ViewProps & { children?: ReactNode }) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  return (
    <View style={[styles.row, { borderBottomColor: palette.border }, style]} {...rest}>
      {children}
    </View>
  );
}

export function TableBody({ style, children, ...rest }: ViewProps & { children?: ReactNode }) {
  return (
    <View style={style} {...rest}>
      {children}
    </View>
  );
}

export function TableRow({ style, children, ...rest }: ViewProps & { children?: ReactNode }) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  return (
    <View style={[styles.row, { borderBottomColor: palette.border }, style]} {...rest}>
      {children}
    </View>
  );
}

export function TableHead({ style, children, ...rest }: TextProps & { children?: ReactNode }) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  return (
    <Text style={[styles.headCell, { color: palette.icon }, style]} {...rest}>
      {children}
    </Text>
  );
}

export function TableCell({ style, children, ...rest }: ViewProps & { children?: ReactNode }) {
  return (
    <View style={[styles.cell, style]} {...rest}>
      {children}
    </View>
  );
}

export function TableFooter({ style, children, ...rest }: ViewProps & { children?: ReactNode }) {
  return (
    <View style={style} {...rest}>
      {children}
    </View>
  );
}

export function TableCaption(_props: { children?: ReactNode }) {
  return null;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 8,
    paddingVertical: 10,
  },
  headCell: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
  },
  cell: {
    flex: 1,
    paddingVertical: 4,
  },
});
