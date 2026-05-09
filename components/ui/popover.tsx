import type { ReactElement, ReactNode } from 'react';
import { createContext, useCallback, useContext, useMemo, useState, cloneElement, isValidElement } from 'react';
import { Modal, Pressable, StyleSheet, View, type ViewProps } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type PopoverContextValue = {
  open: boolean;
  setOpen: (v: boolean) => void;
};

const PopoverContext = createContext<PopoverContextValue | null>(null);

function usePopover() {
  const c = useContext(PopoverContext);
  if (!c) throw new Error('Popover components must be within Popover');
  return c;
}

export type PopoverProps = {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: ReactNode;
};

export function Popover({ open: controlledOpen, onOpenChange, children }: PopoverProps) {
  const [u, setU] = useState(false);
  const open = controlledOpen ?? u;
  const setOpen = useCallback(
    (v: boolean) => {
      onOpenChange?.(v);
      if (controlledOpen === undefined) setU(v);
    },
    [controlledOpen, onOpenChange],
  );
  const ctx = useMemo(() => ({ open, setOpen }), [open, setOpen]);
  return <PopoverContext.Provider value={ctx}>{children}</PopoverContext.Provider>;
}

export function PopoverTrigger({
  asChild,
  children,
}: {
  asChild?: boolean;
  children: ReactNode;
}) {
  const { setOpen } = usePopover();
  if (asChild && isValidElement(children)) {
    const ch = children as ReactElement<{ onPress?: () => void }>;
    const { onPress } = ch.props;
    return cloneElement(ch, {
      onPress: () => {
        setOpen(true);
        onPress?.();
      },
    } as never);
  }
  return <Pressable onPress={() => setOpen(true)}>{children}</Pressable>;
}

export function PopoverContent({ style, children, ...rest }: ViewProps & { children?: ReactNode }) {
  const { open, setOpen } = usePopover();
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
      <Pressable style={styles.scrim} onPress={() => setOpen(false)} />
      <View style={styles.center} pointerEvents="box-none">
        <View style={[styles.panel, { backgroundColor: palette.card, borderColor: palette.border }, style]} {...rest}>
          {children}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  panel: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    maxWidth: 400,
    width: '100%',
    alignSelf: 'center',
  },
});
