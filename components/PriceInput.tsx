import { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Input } from '@/components/ui/input';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export type PriceInputProps = {
  value: string;
  onChange: (value: string) => void;
  style?: object;
  id?: string;
};

function formatDisplay(raw: string): string {
  const cleaned = raw.replace(/[^0-9]/g, '');
  if (!cleaned) return '';
  return parseInt(cleaned, 10).toLocaleString('en-US');
}

function parseToNumeric(display: string): string {
  return display.replace(/[^0-9]/g, '');
}

export function PriceInput({ value, onChange, style, id }: PriceInputProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  const handleChange = useCallback(
    (text: string) => {
      onChange(parseToNumeric(text));
    },
    [onChange],
  );

  return (
    <View style={[styles.row, style]}>
      <Text style={[styles.prefix, { color: palette.icon }]}>$</Text>
      <Input
        nativeID={id}
        keyboardType="number-pad"
        placeholder="1,000,000"
        value={formatDisplay(value)}
        onChangeText={handleChange}
        style={styles.input}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    position: 'relative',
    justifyContent: 'center',
  },
  prefix: {
    position: 'absolute',
    left: 12,
    top: '50%',
    marginTop: -10,
    fontSize: 15,
    zIndex: 1,
  },
  input: {
    paddingLeft: 28,
  },
});
