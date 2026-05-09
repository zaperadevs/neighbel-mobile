import * as Linking from 'expo-linking';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NavHeader } from '@/components/NavHeader';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { FAQ_SECTIONS } from '@/src/lib/legal-static';

export default function FaqScreen() {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.background, paddingTop: insets.top }}
      contentContainerStyle={styles.body}>
      <NavHeader />
      <Text style={[styles.title, { color: palette.text }]}>Neighbel FAQ</Text>
      <Text style={[styles.intro, { color: palette.icon }]}>
        Home tours, agents, and listings: common questions aligned with our web app.
      </Text>
      {FAQ_SECTIONS.map((sec) => (
        <View key={sec.title} style={styles.block}>
          <Text style={[styles.h2, { color: palette.text }]}>{sec.title}</Text>
          {sec.items.map((item) => (
            <View key={item.q} style={styles.qa}>
              <Text style={[styles.q, { color: palette.text }]}>{item.q}</Text>
              <Text style={[styles.a, { color: palette.icon }]}>{item.a}</Text>
            </View>
          ))}
        </View>
      ))}
      <View style={styles.footerRow}>
        <Text style={[styles.footer, { color: palette.icon }]}>Still have questions? </Text>
        <Pressable onPress={() => Linking.openURL('mailto:support@neighbel.com')}>
          <Text style={[styles.footer, { color: palette.primary, textDecorationLine: 'underline' }]}>Contact us</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  body: { padding: 24, gap: 16, paddingBottom: 48 },
  title: { fontSize: 24, fontWeight: '700' },
  intro: { fontSize: 15, lineHeight: 22 },
  block: { gap: 12 },
  h2: { fontSize: 18, fontWeight: '600' },
  qa: { marginBottom: 12, gap: 4 },
  q: { fontSize: 15, fontWeight: '600' },
  a: { fontSize: 15, lineHeight: 22 },
  footerRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', marginTop: 8 },
  footer: { fontSize: 14, lineHeight: 20 },
});
