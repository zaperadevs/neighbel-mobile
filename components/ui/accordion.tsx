import type { ReactNode } from 'react';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export function Accordion({ children }: { children?: ReactNode }) {
  return <View>{children}</View>;
}

export function AccordionItem({ children }: { children?: ReactNode }) {
  return <View style={styles.item}>{children}</View>;
}

export function AccordionTrigger({ children }: { children?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  return (
    <Pressable onPress={() => setOpen(!open)} style={styles.trigger}>
      {typeof children === 'string' ? <Text style={{ color: palette.text }}>{children}</Text> : children}
    </Pressable>
  );
}

export function AccordionContent({ children }: { children?: ReactNode }) {
  return <View style={styles.content}>{children}</View>;
}

const styles = StyleSheet.create({
  item: { marginBottom: 8 },
  trigger: { paddingVertical: 10 },
  content: { paddingBottom: 8 },
});
