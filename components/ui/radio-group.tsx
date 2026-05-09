import type { ReactNode } from 'react';
import { createContext, useContext, useMemo } from 'react';
import { Pressable, StyleSheet, View, type ViewProps } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type RadioCtx = {
  value?: string;
  onValueChange?: (v: string) => void;
};

const RadioContext = createContext<RadioCtx | null>(null);

export type RadioGroupProps = ViewProps & {
  value?: string;
  onValueChange?: (v: string) => void;
  children?: ReactNode;
};

export function RadioGroup({ value, onValueChange, style, children, ...rest }: RadioGroupProps) {
  const ctx = useMemo(() => ({ value, onValueChange }), [value, onValueChange]);
  return (
    <RadioContext.Provider value={ctx}>
      <View style={[styles.group, style]} {...rest}>
        {children}
      </View>
    </RadioContext.Provider>
  );
}

export type RadioGroupItemProps = ViewProps & {
  value: string;
};

export function RadioGroupItem({ value, style, ...rest }: RadioGroupItemProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const ctx = useContext(RadioContext);
  const selected = ctx?.value === value;

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={() => ctx?.onValueChange?.(value)}
      style={({ pressed }) => [
        styles.itemOuter,
        {
          borderColor: selected ? palette.primary : palette.border,
          opacity: pressed ? 0.85 : 1,
        },
        style,
      ]}
      {...rest}>
      {selected ? <View style={[styles.itemInner, { backgroundColor: palette.primary }]} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  group: {
    gap: 10,
  },
  itemOuter: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
