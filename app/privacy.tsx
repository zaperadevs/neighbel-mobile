import * as Linking from 'expo-linking';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NavHeader } from '@/components/NavHeader';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { PRIVACY_SECTIONS } from '@/src/lib/legal-static';

export default function PrivacyScreen() {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.background, paddingTop: insets.top }}
      contentContainerStyle={styles.body}>
      <NavHeader />
      <Text style={[styles.title, { color: palette.text }]}>Privacy Policy</Text>
      <Text style={[styles.meta, { color: palette.icon }]}>Last Updated: March 11, 2026</Text>
      {PRIVACY_SECTIONS.map((s) => (
        <View key={s.title} style={styles.section}>
          <Text style={[styles.h2, { color: palette.text }]}>{s.title}</Text>
          <Text style={[styles.p, { color: palette.icon }]}>{s.body}</Text>
        </View>
      ))}
      <Pressable onPress={() => Linking.openURL('mailto:support@neighbel.com')}>
        <Text style={[styles.link, { color: palette.primary }]}>support@neighbel.com</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  body: { padding: 24, gap: 12, paddingBottom: 48 },
  title: { fontSize: 24, fontWeight: '700' },
  meta: { fontSize: 13, marginBottom: 8 },
  section: { marginBottom: 20, gap: 8 },
  h2: { fontSize: 18, fontWeight: '600' },
  p: { fontSize: 15, lineHeight: 22 },
  link: { fontSize: 15, textDecorationLine: 'underline', marginTop: 8 },
});
