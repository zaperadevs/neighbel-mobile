import type { ReactNode } from 'react';
import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type ViewProps } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type TabsContextValue = {
  value: string;
  setValue: (v: string) => void;
};

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabs() {
  const c = useContext(TabsContext);
  if (!c) throw new Error('Tabs parts must be used within Tabs');
  return c;
}

export function Tabs({
  defaultValue,
  value: controlled,
  onValueChange,
  children,
  style,
  ...rest
}: ViewProps & {
  defaultValue?: string;
  value?: string;
  onValueChange?: (v: string) => void;
  children?: ReactNode;
}) {
  const [u, setU] = useState(defaultValue ?? '');
  const value = controlled ?? u;
  const setValue = useCallback(
    (v: string) => {
      onValueChange?.(v);
      if (controlled === undefined) setU(v);
    },
    [controlled, onValueChange],
  );
  const ctx = useMemo(() => ({ value, setValue }), [value, setValue]);
  return (
    <TabsContext.Provider value={ctx}>
      <View style={style} {...rest}>
        {children}
      </View>
    </TabsContext.Provider>
  );
}

export function TabsList({ style, children, ...rest }: ViewProps & { children?: ReactNode }) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  return (
    <View style={[styles.list, { backgroundColor: palette.muted }, style]} {...rest}>
      {children}
    </View>
  );
}

export function TabsTrigger({
  value,
  style,
  children,
  ...rest
}: ViewProps & { value: string; children?: ReactNode }) {
  const { value: active, setValue } = useTabs();
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const on = active === value;

  return (
    <Pressable
      onPress={() => setValue(value)}
      style={[styles.trigger, on && { backgroundColor: palette.card }, style]}
      {...rest}>
      {typeof children === 'string' || typeof children === 'number' ? (
        <Text style={{ color: on ? palette.text : palette.icon, fontWeight: on ? '600' : '500', fontSize: 14 }}>
          {children}
        </Text>
      ) : (
        children
      )}
    </Pressable>
  );
}

export function TabsContent({
  value,
  style,
  children,
  ...rest
}: ViewProps & { value: string; children?: ReactNode }) {
  const { value: active } = useTabs();
  if (active !== value) return null;
  return (
    <View style={style} {...rest}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    flexDirection: 'row',
    borderRadius: 10,
    padding: 4,
    gap: 4,
  },
  trigger: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
});
