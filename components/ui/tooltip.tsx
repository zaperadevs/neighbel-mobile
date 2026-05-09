import type { ReactElement, ReactNode } from 'react';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, cloneElement, isValidElement } from 'react';
import { Modal, Pressable, StyleSheet, Text, View, type ViewProps } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type TooltipContextValue = {
  open: boolean;
  setOpen: (v: boolean) => void;
  setBody: (n: ReactNode) => void;
};

const TooltipContext = createContext<TooltipContextValue | null>(null);

export function TooltipProvider({
  children,
  delayDuration: _delayDuration,
}: {
  children: ReactNode;
  delayDuration?: number;
}) {
  return <>{children}</>;
}

export function Tooltip({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [body, setBodyState] = useState<ReactNode>(null);
  const setBody = useCallback((n: ReactNode) => {
    setBodyState(n);
  }, []);
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  const ctx = useMemo(() => ({ open, setOpen, setBody }), [open, setOpen, setBody]);

  return (
    <TooltipContext.Provider value={ctx}>
      {children}
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.scrim} onPress={() => setOpen(false)} />
        <View style={styles.center} pointerEvents="box-none">
          <View style={[styles.bubble, { backgroundColor: palette.card, borderColor: palette.border }]}>
            {typeof body === 'string' || typeof body === 'number' ? (
              <Text style={{ color: palette.text, fontSize: 14, lineHeight: 20 }}>{body}</Text>
            ) : (
              body
            )}
          </View>
        </View>
      </Modal>
    </TooltipContext.Provider>
  );
}

export function TooltipTrigger({
  asChild,
  children,
}: {
  asChild?: boolean;
  children: ReactNode;
}) {
  const ctx = useContext(TooltipContext);
  if (!ctx) return <>{children}</>;

  if (asChild && isValidElement(children)) {
    const ch = children as ReactElement<{ onLongPress?: () => void }>;
    return cloneElement(ch, {
      onLongPress: () => {
        ctx.setOpen(true);
        ch.props.onLongPress?.();
      },
    } as never);
  }
  return <Pressable onLongPress={() => ctx.setOpen(true)}>{children}</Pressable>;
}

export function TooltipContent({ style, children, ...rest }: ViewProps & { children?: ReactNode; side?: string }) {
  const ctx = useContext(TooltipContext);
  useEffect(() => {
    if (!ctx) return;
    ctx.setBody(children ?? null);
  }, [ctx, children]);

  return null;
}

const styles = StyleSheet.create({
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  bubble: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 12,
    maxWidth: 300,
  },
});
