import { forwardRef, useState } from 'react';
import { Pressable, StyleSheet, type PressableProps } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export type ToggleVariantsOptions = { variant?: 'default' | 'outline'; size?: 'default' | 'sm' | 'lg' };

export function toggleVariants(_opts?: ToggleVariantsOptions): Record<string, never> {
  return {};
}

export type ToggleProps = PressableProps & {
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (p: boolean) => void;
  variant?: ToggleVariantsOptions['variant'];
  size?: ToggleVariantsOptions['size'];
};

export const Toggle = forwardRef<React.ComponentRef<typeof Pressable>, ToggleProps>(function Toggle(
  { pressed: controlled, defaultPressed, onPressedChange, variant = 'default', size = 'default', style, ...rest },
  ref,
) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const [u, setU] = useState(defaultPressed ?? false);
  const on = controlled ?? u;

  const set = (p: boolean) => {
    onPressedChange?.(p);
    if (controlled === undefined) setU(p);
  };

  const pad = size === 'sm' ? 8 : size === 'lg' ? 16 : 12;
  const minH = size === 'sm' ? 36 : size === 'lg' ? 44 : 40;

  return (
    <Pressable
      ref={ref}
      onPress={() => set(!on)}
      style={(s) => [
        styles.base,
        {
          minHeight: minH,
          paddingHorizontal: pad,
          borderWidth: variant === 'outline' ? 1 : 0,
          borderColor: palette.border,
          backgroundColor: on ? palette.muted : 'transparent',
          opacity: s.pressed ? 0.9 : 1,
        },
        typeof style === 'function' ? style(s) : style,
      ]}
      {...rest}
    />
  );
});

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
});
