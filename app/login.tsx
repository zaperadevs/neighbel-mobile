import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';

import { NavHeader } from '@/components/NavHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { isSafeRedirect } from '@/src/lib/auth-redirect';

export default function LoginScreen() {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{ redirect?: string }>();
  const { signIn, getRedirectPath } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const redirectUrl = typeof params.redirect === 'string' ? params.redirect : undefined;

  async function onSubmit() {
    if (loading) return;
    setError('');
    setLoading(true);
    try {
      const { error: signInError, profile: fetchedProfile, isAdmin: isUserAdmin } = await signIn(
        email.trim(),
        password,
      );
      if (signInError) {
        setError('Invalid email or password.');
        return;
      }
      if (!fetchedProfile?.role) {
        setError('Account setup is incomplete. Please contact support@neighbel.com');
        return;
      }
      if (redirectUrl && isSafeRedirect(redirectUrl)) {
        router.replace(redirectUrl as never);
        return;
      }
      const path = getRedirectPath(fetchedProfile, isUserAdmin);
      if (path === '/login') {
        setError('Account setup is incomplete. Please contact support@neighbel.com');
        return;
      }
      router.replace(path as never);
    } catch {
      setError('Invalid email or password.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={[styles.root, { paddingTop: insets.top, backgroundColor: palette.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <NavHeader />
      <View style={styles.body}>
        <Text style={[styles.title, { color: palette.text }]}>Welcome back</Text>
        <Text style={[styles.sub, { color: palette.icon }]}>
          {redirectUrl ? 'Log in to continue.' : 'Log in to continue to your dashboard.'}
        </Text>

        <View style={styles.field}>
          <Label>Email</Label>
          <Input
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="you@example.com"
            style={styles.input}
          />
        </View>
        <View style={styles.field}>
          <Label>Password</Label>
          <Input
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="Password"
            style={styles.input}
          />
        </View>

        {error ? <Text style={{ color: palette.destructive }}>{error}</Text> : null}

        <Button title="Log in" variant="hero" onPress={() => void onSubmit()} disabled={loading} />
        {loading ? <ActivityIndicator /> : null}

        <Link href="/forgot-password" asChild>
          <Pressable>
            <Text style={{ color: palette.primary }}>Forgot password?</Text>
          </Pressable>
        </Link>
        <Link href="/signup" asChild>
          <Pressable>
            <Text style={{ color: palette.icon }}>Need an account? Sign up</Text>
          </Pressable>
        </Link>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: { flex: 1, padding: 24, gap: 14 },
  title: { fontSize: 26, fontWeight: '700' },
  sub: { fontSize: 15, marginBottom: 8 },
  field: { gap: 6 },
  input: { marginTop: 4 },
});
