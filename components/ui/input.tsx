import { forwardRef } from 'react';
import { StyleSheet, TextInput, type TextInputProps } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export type InputProps = TextInputProps & {
  /** When true, uses slightly shorter min height (dense fields). */
  dense?: boolean;
};

export const Input = forwardRef<TextInput, InputProps>(function Input(
  { style, dense, placeholderTextColor, ...props },
  ref,
) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  return (
    <TextInput
      ref={ref}
      placeholderTextColor={placeholderTextColor ?? palette.icon}
      style={[
        styles.base,
        dense && styles.dense,
        {
          color: palette.text,
          backgroundColor: scheme === 'light' ? '#FFFFFF' : palette.card,
          borderColor: palette.border,
        },
        style,
      ]}
      {...props}
    />
  );
});

const styles = StyleSheet.create({
  base: {
    minHeight: 40,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 16,
  },
  dense: {
    minHeight: 36,
    fontSize: 15,
  },
});
