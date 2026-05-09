import type { ReactElement, ReactNode } from 'react';
import { createContext, useCallback, useContext, useMemo, useState, isValidElement } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, View, type ViewProps } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type SelectCtx = {
  value?: string;
  onValueChange?: (v: string) => void;
  open: boolean;
  setOpen: (o: boolean) => void;
  labelByValue: Record<string, string>;
  registerLabel: (value: string, label: string) => void;
};

const SelectContext = createContext<SelectCtx | null>(null);

function useSelect() {
  const ctx = useContext(SelectContext);
  if (!ctx) throw new Error('Select components must be used within Select');
  return ctx;
}

export type SelectProps = {
  value?: string;
  onValueChange?: (v: string) => void;
  children: ReactNode;
};

export function Select({ value, onValueChange, children }: SelectProps) {
  const [open, setOpen] = useState(false);
  const [labelByValue, setLabelByValue] = useState<Record<string, string>>({});

  const registerLabel = useCallback((v: string, label: string) => {
    setLabelByValue((prev) => (prev[v] === label ? prev : { ...prev, [v]: label }));
  }, []);

  const ctx = useMemo(
    () => ({ value, onValueChange, open, setOpen, labelByValue, registerLabel }),
    [value, onValueChange, open, labelByValue, registerLabel],
  );

  return <SelectContext.Provider value={ctx}>{children}</SelectContext.Provider>;
}

export function SelectGroup(_props: { children?: ReactNode }) {
  return null;
}

export function SelectValue({ placeholder }: { placeholder?: string }) {
  const { value, labelByValue } = useSelect();
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const text = value ? labelByValue[value] ?? value : placeholder ?? 'Select…';
  return <Text style={{ color: value ? palette.text : palette.icon, fontSize: 16 }}>{text}</Text>;
}

export function SelectTrigger({ children, style, ...rest }: ViewProps & { children?: ReactNode }) {
  const { setOpen } = useSelect();
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  return (
    <Pressable
      onPress={() => setOpen(true)}
      style={[styles.trigger, { borderColor: palette.border, backgroundColor: scheme === 'light' ? '#FFFFFF' : palette.card }, style]}
      {...rest}>
      {children}
    </Pressable>
  );
}

export type SelectContentProps = ViewProps & {
  children?: ReactNode;
};

export function SelectContent({ children }: SelectContentProps) {
  const { open, setOpen, value, onValueChange } = useSelect();
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  const items = useMemo(() => {
    const out: { value: string; label: string }[] = [];
    const visit = (node: ReactNode) => {
      if (!isValidElement(node)) return;
      const el = node as ReactElement<{ value?: string; children?: ReactNode }>;
      if (el.type === SelectItem) {
        const v = el.props.value;
        const ch = el.props.children;
        const label = typeof ch === 'string' || typeof ch === 'number' ? String(ch) : v ?? '';
        if (v) out.push({ value: v, label });
      }
      if (el.props?.children) {
        const ch = el.props.children;
        if (Array.isArray(ch)) ch.forEach(visit);
        else visit(ch);
      }
    };
    visit(children);
    return out;
  }, [children]);

  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
      <Pressable style={styles.scrim} onPress={() => setOpen(false)} />
      <View style={styles.sheetWrap} pointerEvents="box-none">
        <View style={[styles.sheet, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <FlatList
            data={items}
            keyExtractor={(item) => item.value}
            renderItem={({ item }) => (
              <Pressable
                style={[styles.row, value === item.value && { backgroundColor: palette.muted }]}
                onPress={() => {
                  onValueChange?.(item.value);
                  setOpen(false);
                }}>
                <Text style={{ color: palette.text, fontSize: 16 }}>{item.label}</Text>
              </Pressable>
            )}
          />
        </View>
      </View>
    </Modal>
  );
}

export type SelectItemProps = ViewProps & {
  value: string;
  children?: ReactNode;
};

export function SelectItem({ value, children }: SelectItemProps) {
  const { registerLabel } = useSelect();
  const label = typeof children === 'string' || typeof children === 'number' ? String(children) : value;
  registerLabel(value, label);
  return null;
}

export function SelectScrollUpButton() {
  return null;
}

export function SelectScrollDownButton() {
  return null;
}

const styles = StyleSheet.create({
  trigger: {
    minHeight: 44,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  sheetWrap: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  sheet: {
    maxHeight: 360,
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
  },
  row: {
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
});
