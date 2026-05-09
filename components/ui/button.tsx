import { forwardRef, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  type PressableProps,
  StyleSheet,
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export type ButtonVariant =
  | 'default'
  | 'destructive'
  | 'outline'
  | 'secondary'
  | 'ghost'
  | 'link'
  | 'hero'
  | 'accent'
  | 'success'
  | 'pending';

export type ButtonSize = 'default' | 'sm' | 'lg' | 'xl' | 'icon';

export type ButtonProps = PressableProps & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  /** When set, renders label text (preferred over children for simple cases). */
  title?: string;
  children?: ReactNode;
};

export type ButtonVariantsOptions = { variant?: ButtonVariant; size?: ButtonSize };

/** Web/shadcn compatibility: class-name helper is a no-op on RN; prefer `<Button variant />`. */
export function buttonVariants(_opts?: ButtonVariantsOptions): Record<string, never> {
  return {};
}

const WHITE = '#FFFFFF';

function usePalette() {
  const scheme = useColorScheme() ?? 'light';
  return Colors[scheme];
}

function sizeToLayout(size: ButtonSize): ViewStyle {
  switch (size) {
    case 'sm':
      return { minHeight: 36, paddingHorizontal: 12, paddingVertical: 8 };
    case 'lg':
      return { minHeight: 48, paddingHorizontal: 24, paddingVertical: 12 };
    case 'xl':
      return { minHeight: 56, paddingHorizontal: 32, paddingVertical: 14 };
    case 'icon':
      return { minHeight: 40, width: 40, paddingHorizontal: 0, paddingVertical: 0 };
    default:
      return { minHeight: 40, paddingHorizontal: 16, paddingVertical: 10 };
  }
}

function variantColors(
  palette: (typeof Colors)['light'],
  variant: ButtonVariant,
): { background: string; border: string; borderWidth: number; text: string } {
  switch (variant) {
    case 'destructive':
      return { background: palette.destructive, border: 'transparent', borderWidth: 0, text: WHITE };
    case 'outline':
      return {
        background: 'transparent',
        border: palette.border,
        borderWidth: 1,
        text: palette.text,
      };
    case 'secondary':
      return { background: palette.muted, border: 'transparent', borderWidth: 0, text: palette.text };
    case 'ghost':
      return { background: 'transparent', border: 'transparent', borderWidth: 0, text: palette.text };
    case 'link':
      return { background: 'transparent', border: 'transparent', borderWidth: 0, text: palette.primary };
    case 'hero':
    case 'success':
      return { background: palette.primary, border: 'transparent', borderWidth: 0, text: WHITE };
    case 'accent':
      return { background: palette.accent, border: 'transparent', borderWidth: 0, text: palette.text };
    case 'pending':
      return { background: palette.warning, border: 'transparent', borderWidth: 0, text: palette.text };
    default:
      return { background: palette.primary, border: 'transparent', borderWidth: 0, text: WHITE };
  }
}

export const Button = forwardRef<View, ButtonProps>(function Button(
  {
    variant = 'default',
    size = 'default',
    loading = false,
    disabled,
    title,
    children,
    style,
    ...pressableProps
  },
  ref,
) {
  const palette = usePalette();
  const colors = variantColors(palette, variant);
  const layout = sizeToLayout(size);
  const linkLayout: ViewStyle = variant === 'link' ? { paddingHorizontal: 0, paddingVertical: 4 } : {};
  const isDisabled = Boolean(disabled || loading);

  const label =
    typeof children === 'string' || typeof children === 'number' ? String(children) : title ?? null;

  const content =
    variant === 'link' ? (
      <Text
        style={[
          styles.label,
          styles.linkLabel,
          { color: colors.text },
          size === 'sm' && styles.labelSm,
          size === 'lg' && styles.labelLg,
          size === 'xl' && styles.labelXl,
        ]}>
        {label ?? children}
      </Text>
    ) : (
      <View style={styles.row}>
        {loading ? <ActivityIndicator color={colors.text} style={styles.spinner} /> : null}
        {label != null ? (
          <Text
            style={[
              styles.label,
              { color: colors.text },
              size === 'sm' && styles.labelSm,
              size === 'lg' && styles.labelLg,
              size === 'xl' && styles.labelXl,
            ]}>
            {label}
          </Text>
        ) : (
          children
        )}
      </View>
    );

  return (
    <Pressable
      ref={ref}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      disabled={isDisabled}
      style={(pressableState) => [
        styles.base,
        variant === 'link' ? linkLayout : layout,
        {
          backgroundColor: colors.background,
          borderColor: colors.border,
          borderWidth: colors.borderWidth,
          opacity: isDisabled ? 0.5 : pressableState.pressed && variant !== 'link' ? 0.92 : 1,
        },
        size === 'icon' && styles.iconButton,
        typeof style === 'function' ? style(pressableState) : style,
      ]}
      {...pressableProps}>
      {content}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    flexDirection: 'row',
  },
  iconButton: {
    width: 40,
    paddingHorizontal: 0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  spinner: {
    marginRight: 4,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  } as TextStyle,
  labelSm: { fontSize: 13 },
  labelLg: { fontSize: 16 },
  labelXl: { fontSize: 17 },
  linkLabel: {
    textDecorationLine: 'underline',
    fontWeight: '500',
  },
});
