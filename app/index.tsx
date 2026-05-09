import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Link } from 'expo-router';

import { NavHeader } from '@/components/NavHeader';
import { Button } from '@/components/ui/button';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function LandingScreen() {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  return (
    <View style={[styles.root, { paddingTop: insets.top, backgroundColor: palette.background }]}>
      <NavHeader />
      <View style={styles.body}>
        <Text style={[styles.title, { color: palette.text }]}>Neighbel</Text>
        <Text style={[styles.sub, { color: palette.icon }]}>
          Browse listings, discover agents, and manage tours from your phone.
        </Text>
        <Link href="/listings" asChild>
          <Button title="Browse listings" variant="hero" />
        </Link>
        {user ? (
          <Link href="/discover" asChild>
            <Button title="Go to Discover" variant="outline" />
          </Link>
        ) : (
          <Link href="/login" asChild>
            <Button title="Log in" variant="outline" />
          </Link>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: { flex: 1, padding: 24, gap: 16, justifyContent: 'center' },
  title: { fontSize: 32, fontWeight: '800' },
  sub: { fontSize: 16, lineHeight: 24, marginBottom: 8 },
});
