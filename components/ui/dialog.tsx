import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, Text, View, type ModalProps, type TextProps, type ViewProps } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

import { Button } from '@/components/ui/button';

export type DialogProps = Omit<ModalProps, 'visible'> & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
};

/**
 * RN replacement for web `Dialog`: full-screen scrim + centered panel.
 */
export function Dialog({ open, onOpenChange, children, ...modalProps }: DialogProps) {
  return (
    <Modal
      visible={open}
      transparent
      animationType="fade"
      onRequestClose={() => onOpenChange(false)}
      {...modalProps}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => onOpenChange(false)} />
        <View pointerEvents="box-none" style={styles.center}>
          {children}
        </View>
      </View>
    </Modal>
  );
}

export function DialogContent({ style, ...props }: ViewProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  return (
    <View
      style={[
        styles.panel,
        {
          backgroundColor: palette.card,
          borderColor: palette.border,
        },
        style,
      ]}
      {...props}
    />
  );
}

export function DialogHeader({ style, ...props }: ViewProps) {
  return <View style={[styles.header, style]} {...props} />;
}

export function DialogFooter({ style, ...props }: ViewProps) {
  return <View style={[styles.footer, style]} {...props} />;
}

export function DialogTitle({ style, ...props }: TextProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  return <Text style={[styles.title, { color: palette.text }, style]} {...props} />;
}

export function DialogDescription({ style, ...props }: TextProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  return <Text style={[styles.description, { color: palette.icon }, style]} {...props} />;
}

export type DialogCloseProps = {
  label?: string;
  onPress: () => void;
};

export function DialogClose({ label = 'Close', onPress }: DialogCloseProps) {
  return <Button variant="outline" size="sm" title={label} onPress={onPress} />;
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  center: {
    width: '100%',
    maxWidth: 400,
    paddingHorizontal: 24,
  },
  panel: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 20,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 12,
  },
  header: {
    marginBottom: 12,
    gap: 6,
  },
  footer: {
    marginTop: 20,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
  },
});
