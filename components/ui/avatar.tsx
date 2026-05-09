import type { ReactNode } from 'react';
import { Image, StyleSheet, Text, View, type ImageProps, type ViewProps } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export function Avatar({ style, ...rest }: ViewProps) {
  return <View style={[styles.root, style]} {...rest} />;
}

export function AvatarImage({ style, ...rest }: ImageProps) {
  return <Image style={[styles.image, style]} {...rest} />;
}

export function AvatarFallback({ style, children, ...rest }: ViewProps & { children?: ReactNode }) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  return (
    <View style={[styles.fallback, { backgroundColor: palette.muted }, style]} {...rest}>
      {typeof children === 'string' || typeof children === 'number' ? (
        <Text style={[styles.fallbackText, { color: palette.text }]}>{children}</Text>
      ) : (
        children
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'relative',
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  fallback: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
