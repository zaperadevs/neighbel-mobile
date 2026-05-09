import { useEffect, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { NavHeader } from '@/components/NavHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { supabase } from '@/src/integrations/supabase/client';

export default function ResetPasswordScreen() {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{ code?: string; error?: string }>();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (params.error === 'invalid_link') {
      setError('This reset link is invalid or expired.');
      setBusy(false);
      return;
    }
    const code = typeof params.code === 'string' ? params.code : undefined;
    if (code) {
      void supabase.auth.exchangeCodeForSession(code).then(({ error: e }) => {
        if (e) setError('This reset link is invalid or expired.');
        else setReady(true);
        setBusy(false);
      });
      return;
    }
    void supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) setReady(true);
      else setError('Open this screen from the link in your email.');
      setBusy(false);
    });
  }, [params.code, params.error]);

  async function onSave() {
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setError('');
    setBusy(true);
    const { error: e } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (e) {
      setError(e.message);
      return;
    }
    router.replace('/login' as never);
  }

  return (
    <KeyboardAvoidingView
      style={[styles.root, { paddingTop: insets.top, backgroundColor: palette.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <NavHeader />
      <View style={styles.body}>
        <Text style={[styles.title, { color: palette.text }]}>Choose a new password</Text>
        {busy ? <ActivityIndicator /> : null}
        {!busy && ready ? (
          <>
            <View style={styles.field}>
              <Label>New password</Label>
              <Input value={password} onChangeText={setPassword} secureTextEntry style={styles.input} />
            </View>
            <View style={styles.field}>
              <Label>Confirm</Label>
              <Input value={confirm} onChangeText={setConfirm} secureTextEntry style={styles.input} />
            </View>
            {error ? <Text style={{ color: palette.destructive }}>{error}</Text> : null}
            <Button title="Update password" variant="hero" onPress={() => void onSave()} />
          </>
        ) : null}
        {!busy && !ready && error ? <Text style={{ color: palette.destructive }}>{error}</Text> : null}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: { flex: 1, padding: 24, gap: 14 },
  title: { fontSize: 22, fontWeight: '700' },
  field: { gap: 6 },
  input: { marginTop: 4 },
});
