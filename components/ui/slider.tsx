import { StyleSheet, Text, View } from 'react-native';

/** Placeholder until `@react-native-community/slider` or similar is added. */
export function Slider(_props: { value?: number[]; onValueChange?: (v: number[]) => void; max?: number; min?: number; step?: number }) {
  return (
    <View style={styles.box}>
      <Text style={styles.muted}>Slider</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { padding: 12 },
  muted: { opacity: 0.5, fontSize: 13 },
});
