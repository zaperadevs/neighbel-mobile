import type { ReactElement, ReactNode } from 'react';
import { createContext, useCallback, useContext, useMemo, useState, cloneElement, isValidElement } from 'react';
import { Modal, Pressable, StyleSheet, Text, View, type ViewProps } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type DropdownMenuContextValue = { open: boolean; setOpen: (v: boolean) => void };

const DropdownMenuContext = createContext<DropdownMenuContextValue | null>(null);

function useMenu() {
  const c = useContext(DropdownMenuContext);
  if (!c) throw new Error('Dropdown menu components must be within DropdownMenu');
  return c;
}

export function DropdownMenu({ children }: { children: ReactNode }) {
  const [open, setOpenState] = useState(false);
  const setOpen = useCallback((v: boolean) => setOpenState(v), []);
  const v = useMemo(() => ({ open, setOpen }), [open, setOpen]);
  return <DropdownMenuContext.Provider value={v}>{children}</DropdownMenuContext.Provider>;
}

export function DropdownMenuTrigger({
  asChild,
  children,
}: {
  asChild?: boolean;
  children: ReactNode;
}) {
  const { setOpen } = useMenu();
  if (asChild && isValidElement(children)) {
    const ch = children as ReactElement<{ onPress?: () => void }>;
    return cloneElement(ch, {
      onPress: () => {
        setOpen(true);
        ch.props.onPress?.();
      },
    } as never);
  }
  return <Pressable onPress={() => setOpen(true)}>{children}</Pressable>;
}

export function DropdownMenuContent({ style, children, ...rest }: ViewProps & { children?: ReactNode }) {
  const { open, setOpen } = useMenu();
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
      <Pressable style={styles.scrim} onPress={() => setOpen(false)} />
      <View style={styles.sheetWrap} pointerEvents="box-none">
        <View style={[styles.sheet, { backgroundColor: palette.card, borderColor: palette.border }, style]} {...rest}>
          {children}
        </View>
      </View>
    </Modal>
  );
}

export function DropdownMenuItem({
  children,
  onPress,
  destructive,
  style,
  ...rest
}: ViewProps & {
  children?: ReactNode;
  onPress?: () => void;
  destructive?: boolean;
}) {
  const { setOpen } = useMenu();
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const color = destructive ? palette.destructive : palette.text;

  return (
    <Pressable
      style={({ pressed }) => [styles.item, { opacity: pressed ? 0.85 : 1 }, style]}
      onPress={() => {
        onPress?.();
        setOpen(false);
      }}
      {...rest}>
      {typeof children === 'string' || typeof children === 'number' ? (
        <Text style={{ color, fontSize: 16 }}>{children}</Text>
      ) : (
        children
      )}
    </Pressable>
  );
}

export function DropdownMenuGroup({ children }: { children?: ReactNode }) {
  return <View>{children}</View>;
}

export function DropdownMenuSeparator() {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: palette.border, marginVertical: 4 }} />;
}

export function DropdownMenuLabel({ children }: { children?: ReactNode }) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  return (
    <Text style={{ color: palette.icon, fontSize: 12, fontWeight: '600', paddingHorizontal: 12, paddingVertical: 6 }}>
      {children}
    </Text>
  );
}

export function DropdownMenuSub(_props: { children?: ReactNode }) {
  return null;
}

export function DropdownMenuSubTrigger(_props: { children?: ReactNode }) {
  return null;
}

export function DropdownMenuSubContent(_props: { children?: ReactNode }) {
  return null;
}

export function DropdownMenuRadioGroup(_props: { children?: ReactNode }) {
  return null;
}

export function DropdownMenuRadioItem(_props: { children?: ReactNode; value?: string }) {
  return null;
}

export function DropdownMenuCheckboxItem(_props: { children?: ReactNode; checked?: boolean }) {
  return null;
}

export function DropdownMenuShortcut(_props: { children?: ReactNode }) {
  return null;
}

const styles = StyleSheet.create({
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  sheetWrap: {
    flex: 1,
    justifyContent: 'flex-start',
    paddingTop: 80,
    alignItems: 'flex-end',
    paddingRight: 16,
  },
  sheet: {
    minWidth: 200,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 6,
    overflow: 'hidden',
  },
  item: {
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
});
