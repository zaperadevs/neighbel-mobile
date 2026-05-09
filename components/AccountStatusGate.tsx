import type { ReactNode } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Linking, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useColorScheme } from '@/hooks/use-color-scheme';

import { Button } from '@/components/ui/button';

const SUPPORT_EMAIL = 'support@neighbel.com';

export function AccountStatusGate({ children }: { children: ReactNode }) {
  const { profile, isLoading, user, signOut } = useAuth();
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  if (isLoading || !user || !profile) {
    return <>{children}</>;
  }

  const status = typeof profile.status === 'string' ? profile.status : undefined;

  if (status === 'suspended') {
    return (
      <View style={[styles.screen, { backgroundColor: palette.background }]}>
        <View style={styles.card}>
          <View style={[styles.iconWrap, { backgroundColor: `${palette.warning}22` }]}>
            <Ionicons name="ban-outline" size={36} color={palette.warning} />
          </View>
          <Text style={[styles.title, { color: palette.text }]}>Account Suspended</Text>
          <Text style={[styles.body, { color: palette.icon }]}>
            Your account has been suspended. If you believe this is an error, please contact support.
          </Text>
          <Text style={[styles.link, { color: palette.primary }]} onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}`)}>
            {SUPPORT_EMAIL}
          </Text>
          <Button variant="outline" title="Sign Out" onPress={() => void signOut()} />
        </View>
      </View>
    );
  }

  if (status === 'terminated') {
    return (
      <View style={[styles.screen, { backgroundColor: palette.background }]}>
        <View style={styles.card}>
          <View style={[styles.iconWrap, { backgroundColor: `${palette.destructive}22` }]}>
            <Ionicons name="close-circle-outline" size={36} color={palette.destructive} />
          </View>
          <Text style={[styles.title, { color: palette.text }]}>Account Terminated</Text>
          <Text style={[styles.body, { color: palette.icon }]}>
            Your account has been permanently terminated. For questions, contact support.
          </Text>
          <Text style={[styles.link, { color: palette.primary }]} onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}`)}>
            {SUPPORT_EMAIL}
          </Text>
          <Button variant="outline" title="Sign Out" onPress={() => void signOut()} />
        </View>
      </View>
    );
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  card: {
    maxWidth: 400,
    alignSelf: 'center',
    width: '100%',
    alignItems: 'center',
    gap: 16,
  },
  iconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  link: {
    fontSize: 15,
    textDecorationLine: 'underline',
    marginTop: -8,
  },
});
