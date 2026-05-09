import type { ReactNode } from 'react';
import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type ViewProps } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

import { toggleVariants, type ToggleVariantsOptions } from '@/components/ui/toggle';

type Ctx = {
  type?: 'single' | 'multiple';
  value: string | string[];
  setValue: (v: string | string[]) => void;
  variant?: ToggleVariantsOptions['variant'];
  size?: ToggleVariantsOptions['size'];
};

const TgCtx = createContext<Ctx | null>(null);

export function ToggleGroup({
  type = 'single',
  defaultValue,
  value: controlled,
  onValueChange,
  variant,
  size,
  style,
  children,
  ...rest
}: ViewProps & {
  type?: 'single' | 'multiple';
  defaultValue?: string | string[];
  value?: string | string[];
  onValueChange?: (v: string | string[]) => void;
  variant?: ToggleVariantsOptions['variant'];
  size?: ToggleVariantsOptions['size'];
  children?: ReactNode;
}) {
  void toggleVariants({ variant, size });
  const [u, setU] = useState<string | string[]>(defaultValue ?? (type === 'multiple' ? [] : ''));
  const value = controlled ?? u;
  const setValue = useCallback(
    (v: string | string[]) => {
      onValueChange?.(v);
      if (controlled === undefined) setU(v);
    },
    [controlled, onValueChange],
  );
  const ctx = useMemo(() => ({ type, value, setValue, variant, size }), [type, value, setValue, variant, size]);
  return (
    <TgCtx.Provider value={ctx}>
      <View style={[styles.row, style]} {...rest}>
        {children}
      </View>
    </TgCtx.Provider>
  );
}

export function ToggleGroupItem({
  value,
  children,
  style,
  ...rest
}: ViewProps & { value: string; children?: ReactNode }) {
  const ctx = useContext(TgCtx);
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  if (!ctx) return null;

  const selected =
    ctx.type === 'multiple'
      ? Array.isArray(ctx.value) && ctx.value.includes(value)
      : ctx.value === value;

  return (
    <Pressable
      onPress={() => {
        if (ctx.type === 'multiple') {
          const cur = Array.isArray(ctx.value) ? ctx.value : [];
          const next = cur.includes(value) ? cur.filter((x) => x !== value) : [...cur, value];
          ctx.setValue(next);
        } else {
          ctx.setValue(value);
        }
      }}
      style={[
        styles.item,
        { borderColor: palette.border, backgroundColor: selected ? palette.muted : 'transparent' },
        style,
      ]}
      {...rest}>
      {typeof children === 'string' || typeof children === 'number' ? (
        <Text style={{ color: palette.text, fontSize: 14 }}>{children}</Text>
      ) : (
        children
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  item: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
});
