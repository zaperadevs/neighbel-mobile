import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Link } from 'expo-router';

import { NavHeader } from '@/components/NavHeader';
import { Button } from '@/components/ui/button';
import { Colors } from '@/constants/theme';
import { useIsAdmin } from '@/hooks/useIsAdmin';
import { useColorScheme } from '@/hooks/use-color-scheme';

export function AdminAccountScreen() {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const insets = useSafeAreaInsets();
  const isAdmin = useIsAdmin();

  if (!isAdmin) {
    return (
      <View style={[styles.center, { paddingTop: insets.top, backgroundColor: palette.background }]}>
        <Text style={{ color: palette.text }}>Not authorized.</Text>
      </View>
    );
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top, backgroundColor: palette.background }]}>
      <NavHeader isAdmin />
      <Text style={[styles.title, { color: palette.text }]}>Account</Text>
      <Text style={[styles.body, { color: palette.icon }]}>
        Update your profile or delete your account using the same flows as other roles.
      </Text>
      <Link href="/profile/edit" asChild>
        <Button title="Edit profile" variant="hero" />
      </Link>
      <Link href="/account/delete" asChild>
        <Button title="Delete account" variant="outline" />
      </Link>
      <Link href="/admin/dashboard" asChild>
        <Button title="Admin home" variant="ghost" />
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, padding: 16, gap: 12 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 22, fontWeight: '700' },
  body: { fontSize: 15, lineHeight: 22, marginBottom: 8 },
});
