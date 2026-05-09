import { forwardRef, useRef, type MutableRefObject } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View, type TextInput } from 'react-native';

import { Input, type InputProps } from '@/components/ui/input';

export type ClearableInputProps = InputProps & {
  value: string;
  onClear: () => void;
  /** When true, shift clear button left for another trailing control */
  rightIconSpace?: boolean;
};

export const ClearableInput = forwardRef<TextInput, ClearableInputProps>(function ClearableInput(
  { value, onClear, rightIconSpace = false, style, ...props },
  ref,
) {
  const innerRef = useRef<TextInput>(null);
  const setRefs = (node: TextInput | null) => {
    innerRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) (ref as MutableRefObject<TextInput | null>).current = node;
  };

  const hasValue = value.length > 0;

  return (
    <View style={styles.wrap}>
      <Input
        ref={setRefs}
        value={value}
        style={[style, hasValue && { paddingRight: rightIconSpace ? 80 : 44 }]}
        {...props}
      />
      {hasValue ? (
        <Pressable
          accessibilityLabel="Clear input"
          hitSlop={8}
          onPress={() => {
            onClear();
            innerRef.current?.focus();
          }}
          style={[styles.clearBtn, rightIconSpace ? styles.clearShifted : null]}>
          <Ionicons name="close" size={20} color="#6A727C" />
        </Pressable>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: { position: 'relative', justifyContent: 'center' },
  clearBtn: {
    position: 'absolute',
    right: 10,
    top: '50%',
    marginTop: -12,
    padding: 2,
  },
  clearShifted: { right: 44 },
});
