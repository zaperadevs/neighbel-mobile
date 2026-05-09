import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export function LicenseVerificationConfirmation() {
  const router = useRouter();
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  return (
    <View style={styles.root}>
      <View style={[styles.iconWrap, { backgroundColor: `${palette.warning}22` }]}>
        <Ionicons name="time-outline" size={28} color={palette.warning} />
      </View>
      <Text style={[styles.title, { color: palette.text }]}>Verification submitted</Text>
      <Text style={[styles.body, { color: palette.icon }]}>
        We are reviewing your license. You can browse the app, but you cannot create listings until verified.
      </Text>
      <Button variant="hero" size="lg" title="Go to Dashboard" onPress={() => router.push('/agent/dashboard' as never)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: 'center', gap: 14 },
  iconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 26, fontWeight: '700', textAlign: 'center' },
  body: { fontSize: 14, lineHeight: 20, textAlign: 'center', marginBottom: 6 },
});
