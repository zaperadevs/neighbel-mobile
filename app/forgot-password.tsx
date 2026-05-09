import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Linking from 'expo-linking';
import { Link } from 'expo-router';

import { NavHeader } from '@/components/NavHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { supabase } from '@/src/integrations/supabase/client';

export default function ForgotPasswordScreen() {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const onSubmit = useCallback(async () => {
    setLoading(true);
    try {
      const redirectTo = Linking.createURL('/reset-password');
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
      if (error) console.error(error);
      setSubmitted(true);
    } finally {
      setLoading(false);
    }
  }, [email]);

  return (
    <View style={[styles.root, { paddingTop: insets.top, backgroundColor: palette.background }]}>
      <NavHeader />
      <View style={styles.body}>
        <Text style={[styles.title, { color: palette.text }]}>Reset password</Text>
        {submitted ? (
          <Text style={{ color: palette.icon }}>
            If an account exists for that email, you will receive a link to reset your password.
          </Text>
        ) : (
          <>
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
            <Button title="Send reset link" variant="hero" onPress={() => void onSubmit()} disabled={loading} />
            {loading ? <ActivityIndicator /> : null}
          </>
        )}
        <Link href="/login" asChild>
          <Pressable>
            <Text style={{ color: palette.primary }}>Back to log in</Text>
          </Pressable>
        </Link>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: { flex: 1, padding: 24, gap: 16 },
  title: { fontSize: 24, fontWeight: '700' },
  field: { gap: 6 },
  input: { marginTop: 4 },
});
