import type { ReactNode } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

export function InputOTP(_props: { maxLength?: number; value?: string; onChange?: (v: string) => void }) {
  return (
    <View style={styles.row}>
      <TextInput style={styles.cell} />
    </View>
  );
}

export function InputOTPGroup({ children }: { children?: ReactNode }) {
  return <View style={styles.row}>{children}</View>;
}

export function InputOTPSlot(_props: { index?: number }) {
  return <View style={styles.cell} />;
}

export function InputOTPSeparator() {
  return null;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  cell: { width: 40, height: 44, borderWidth: 1, borderRadius: 8, textAlign: 'center' },
});
