import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View, type PressableProps } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export type CheckboxProps = Omit<PressableProps, 'children'> & {
  checked: boolean | 'indeterminate';
  onCheckedChange?: (next: boolean | 'indeterminate') => void;
};

export function Checkbox({ checked, onCheckedChange, disabled, style, ...rest }: CheckboxProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const isOn = checked === true;
  const indeterminate = checked === 'indeterminate';

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: isOn || indeterminate, disabled: Boolean(disabled) }}
      disabled={disabled}
      onPress={() => {
        if (indeterminate) {
          onCheckedChange?.(true);
        } else {
          onCheckedChange?.(!isOn);
        }
      }}
      style={(s) => [
        styles.box,
        {
          borderColor: isOn || indeterminate ? palette.primary : palette.border,
          backgroundColor: isOn || indeterminate ? palette.primary : scheme === 'light' ? '#FFFFFF' : palette.card,
          opacity: disabled ? 0.5 : s.pressed ? 0.85 : 1,
        },
        typeof style === 'function' ? style(s) : style,
      ]}
      {...rest}>
      {isOn ? <Ionicons name="checkmark" size={16} color="#FFFFFF" /> : null}
      {indeterminate ? <View style={[styles.dash, { backgroundColor: '#FFFFFF' }]} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dash: {
    width: 10,
    height: 2,
    borderRadius: 1,
  },
});
