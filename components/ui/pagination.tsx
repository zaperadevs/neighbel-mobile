import type { ReactNode } from 'react';
import { StyleSheet, Text, View, type ViewProps } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

import { Button, buttonVariants, type ButtonProps } from '@/components/ui/button';

export function Pagination({ style, children, ...rest }: ViewProps & { children?: ReactNode }) {
  return (
    <View accessibilityRole="none" style={[styles.nav, style]} {...rest}>
      {children}
    </View>
  );
}

export function PaginationContent({ style, children, ...rest }: ViewProps & { children?: ReactNode }) {
  return (
    <View style={[styles.row, style]} {...rest}>
      {children}
    </View>
  );
}

export function PaginationItem({ style, children, ...rest }: ViewProps & { children?: ReactNode }) {
  return (
    <View style={style} {...rest}>
      {children}
    </View>
  );
}

export type PaginationLinkProps = ButtonProps & {
  isActive?: boolean;
};

export function PaginationLink({ isActive, variant = 'ghost', ...rest }: PaginationLinkProps) {
  void buttonVariants({ variant: isActive ? 'outline' : variant, size: 'icon' });
  return <Button variant={isActive ? 'outline' : 'ghost'} size="icon" {...rest} />;
}

export function PaginationPrevious(props: PaginationLinkProps) {
  return <Button title="Previous" variant="ghost" size="sm" {...props} />;
}

export function PaginationNext(props: PaginationLinkProps) {
  return <Button title="Next" variant="ghost" size="sm" {...props} />;
}

export function PaginationEllipsis({ style, ...rest }: ViewProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  return (
    <View style={[styles.ellipsis, style]} {...rest}>
      <Text style={{ color: palette.icon }}>…</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  nav: {
    width: '100%',
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  ellipsis: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
