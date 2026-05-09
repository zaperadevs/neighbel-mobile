import type { ReactNode } from 'react';
import { StyleSheet, Text, View, type ViewProps } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export function Breadcrumb({ style, children, ...rest }: ViewProps & { children?: ReactNode }) {
  return (
    <View accessibilityRole="none" accessibilityLabel="Breadcrumb" style={[styles.row, style]} {...rest}>
      {children}
    </View>
  );
}

export function BreadcrumbList({ style, children, ...rest }: ViewProps & { children?: ReactNode }) {
  return (
    <View style={[styles.row, style]} {...rest}>
      {children}
    </View>
  );
}

export function BreadcrumbItem({ style, children, ...rest }: ViewProps & { children?: ReactNode }) {
  return (
    <View style={style} {...rest}>
      {children}
    </View>
  );
}

export function BreadcrumbPage({ children }: { children?: ReactNode }) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  return <Text style={{ color: palette.text, fontWeight: '600' }}>{children}</Text>;
}

export function BreadcrumbSeparator({ children }: { children?: ReactNode }) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  return <Text style={{ color: palette.icon, marginHorizontal: 6 }}>{children ?? '/'}</Text>;
}

export function BreadcrumbLink(_props: { children?: ReactNode; href?: string }) {
  return null;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
});
