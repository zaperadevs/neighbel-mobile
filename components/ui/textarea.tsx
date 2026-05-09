import { forwardRef } from 'react';
import { StyleSheet, TextInput, type TextInputProps } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export type TextareaProps = TextInputProps;

export const Textarea = forwardRef<TextInput, TextareaProps>(function Textarea(
  { style, placeholderTextColor, multiline = true, textAlignVertical = 'top', ...rest },
  ref,
) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  return (
    <TextInput
      ref={ref}
      multiline={multiline}
      textAlignVertical={textAlignVertical}
      placeholderTextColor={placeholderTextColor ?? palette.icon}
      style={[
        styles.base,
        {
          color: palette.text,
          backgroundColor: scheme === 'light' ? '#FFFFFF' : palette.card,
          borderColor: palette.border,
        },
        style,
      ]}
      {...rest}
    />
  );
});

const styles = StyleSheet.create({
  base: {
    minHeight: 100,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
});
