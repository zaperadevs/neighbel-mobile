import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, View, type ViewProps } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export type SheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
};

export function Sheet({ open, onOpenChange, children }: SheetProps) {
  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={() => onOpenChange(false)}>
      <View style={styles.wrap}>
        <Pressable style={styles.scrim} onPress={() => onOpenChange(false)} />
        {children}
      </View>
    </Modal>
  );
}

export function SheetContent({ style, children, ...rest }: ViewProps & { children?: ReactNode }) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  return (
    <View style={[styles.panel, { backgroundColor: palette.card, borderColor: palette.border }, style]} {...rest}>
      {children}
    </View>
  );
}

export function SheetHeader({ style, children, ...rest }: ViewProps & { children?: ReactNode }) {
  return (
    <View style={style} {...rest}>
      {children}
    </View>
  );
}

export function SheetTitle(_props: { children?: ReactNode }) {
  return null;
}

export function SheetDescription(_props: { children?: ReactNode }) {
  return null;
}

export function SheetFooter(_props: { children?: ReactNode }) {
  return null;
}

export function SheetTrigger(_props: { children?: ReactNode }) {
  return null;
}

export function SheetClose(_props: { children?: ReactNode }) {
  return null;
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
  },
  panel: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderTopWidth: 1,
    padding: 20,
    maxHeight: '92%',
  },
});
