import { Children, type ReactNode } from 'react';
import { StyleSheet, Text, View, type ViewProps } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export type BadgeVariant =
  | 'default'
  | 'secondary'
  | 'destructive'
  | 'outline'
  | 'pending'
  | 'approved'
  | 'declined'
  | 'matched';

export type BadgeProps = ViewProps & {
  variant?: BadgeVariant;
  children: ReactNode;
};

function usePalette() {
  const scheme = useColorScheme() ?? 'light';
  return Colors[scheme];
}

function variantStyle(
  palette: (typeof Colors)['light'],
  variant: BadgeVariant,
): { backgroundColor: string; borderColor: string; color: string; borderWidth: number } {
  const text = palette.text;
  switch (variant) {
    case 'secondary':
      return {
        backgroundColor: palette.muted,
        borderColor: 'transparent',
        color: text,
        borderWidth: 0,
      };
    case 'destructive':
      return {
        backgroundColor: `${palette.destructive}26`,
        borderColor: `${palette.destructive}55`,
        color: palette.destructive,
        borderWidth: 1,
      };
    case 'outline':
      return {
        backgroundColor: 'transparent',
        borderColor: palette.border,
        color: text,
        borderWidth: 1,
      };
    case 'pending':
      return {
        backgroundColor: `${palette.warning}26`,
        borderColor: `${palette.warning}55`,
        color: text,
        borderWidth: 1,
      };
    case 'approved':
      return {
        backgroundColor: `${palette.success}26`,
        borderColor: `${palette.success}55`,
        color: palette.success,
        borderWidth: 1,
      };
    case 'declined':
      return {
        backgroundColor: `${palette.destructive}26`,
        borderColor: `${palette.destructive}55`,
        color: palette.destructive,
        borderWidth: 1,
      };
    case 'matched':
      return {
        backgroundColor: `${palette.accent}26`,
        borderColor: `${palette.accent}55`,
        color: palette.accent,
        borderWidth: 1,
      };
    default:
      return {
        backgroundColor: palette.primary,
        borderColor: 'transparent',
        color: '#FFFFFF',
        borderWidth: 0,
      };
  }
}

export function Badge({ variant = 'default', style, children, ...rest }: BadgeProps) {
  const palette = usePalette();
  const v = variantStyle(palette, variant);

  return (
    <View
      style={[
        styles.root,
        {
          backgroundColor: v.backgroundColor,
          borderColor: v.borderColor,
          borderWidth: v.borderWidth,
        },
        style,
      ]}
      {...rest}>
      {Children.map(children, (child, index) =>
        typeof child === 'string' || typeof child === 'number' ? (
          <Text key={index} style={[styles.text, { color: v.color }]} numberOfLines={1}>
            {child}
          </Text>
        ) : (
          child
        ),
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
});
