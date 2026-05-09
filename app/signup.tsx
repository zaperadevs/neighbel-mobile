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
import { Link, useRouter } from 'expo-router';

import { NavHeader } from '@/components/NavHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { UserRole } from '@/src/lib/types';

import type { SellerType } from '@/contexts/AuthContext';

export default function SignupScreen() {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { signUp, getRedirectPath } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [role, setRole] = useState<UserRole>('buyer');
  const [sellerType, setSellerType] = useState<SellerType>('listing_agent');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function onSubmit() {
    if (loading) return;
    setError('');
    setLoading(true);
    try {
      const st = role === 'seller' ? sellerType : undefined;
      const { error: e } = await signUp(
        email.trim(),
        password,
        fullName.trim(),
        role,
        st,
        firstName.trim() || undefined,
        lastName.trim() || undefined,
      );
      if (e) {
        setError(e.message || 'Sign up failed.');
        return;
      }
      router.replace(getRedirectPath() as never);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign up failed.');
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
        <Text style={[styles.title, { color: palette.text }]}>Create account</Text>

        <View style={styles.field}>
          <Label>Full name</Label>
          <Input value={fullName} onChangeText={setFullName} placeholder="Jane Doe" style={styles.input} />
        </View>
        <View style={styles.row}>
          <View style={styles.half}>
            <Label>First name (optional)</Label>
            <Input value={firstName} onChangeText={setFirstName} style={styles.input} />
          </View>
          <View style={styles.half}>
            <Label>Last name (optional)</Label>
            <Input value={lastName} onChangeText={setLastName} style={styles.input} />
          </View>
        </View>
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
          <Input value={password} onChangeText={setPassword} secureTextEntry style={styles.input} />
        </View>

        <Label>I am a</Label>
        <View style={styles.roles}>
          {(['buyer', 'agent', 'seller'] as const).map((r) => (
            <Pressable
              key={r}
              onPress={() => setRole(r)}
              style={[
                styles.roleChip,
                { borderColor: palette.border, backgroundColor: role === r ? palette.primary + '33' : palette.card },
              ]}>
              <Text style={{ color: palette.text, textTransform: 'capitalize' }}>{r}</Text>
            </Pressable>
          ))}
        </View>

        {role === 'seller' ? (
          <>
            <Label>Seller type</Label>
            <View style={styles.roles}>
              <Pressable
                onPress={() => setSellerType('listing_agent')}
                style={[
                  styles.roleChip,
                  {
                    borderColor: palette.border,
                    backgroundColor: sellerType === 'listing_agent' ? palette.primary + '33' : palette.card,
                  },
                ]}>
                <Text style={{ color: palette.text }}>Listing agent</Text>
              </Pressable>
              <Pressable
                onPress={() => setSellerType('for_sale_by_owner')}
                style={[
                  styles.roleChip,
                  {
                    borderColor: palette.border,
                    backgroundColor: sellerType === 'for_sale_by_owner' ? palette.primary + '33' : palette.card,
                  },
                ]}>
                <Text style={{ color: palette.text }}>FSBO</Text>
              </Pressable>
            </View>
          </>
        ) : null}

        {error ? <Text style={{ color: palette.destructive }}>{error}</Text> : null}

        <Button title="Sign up" variant="hero" onPress={() => void onSubmit()} disabled={loading} />
        {loading ? <ActivityIndicator /> : null}

        <Link href="/login" asChild>
          <Pressable>
            <Text style={{ color: palette.icon }}>Already have an account? Log in</Text>
          </Pressable>
        </Link>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: { flex: 1, padding: 24, gap: 12 },
  title: { fontSize: 26, fontWeight: '700', marginBottom: 8 },
  field: { gap: 6 },
  row: { flexDirection: 'row', gap: 12 },
  half: { flex: 1, gap: 6 },
  input: { marginTop: 4 },
  roles: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  roleChip: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 8, borderWidth: 1 },
});
