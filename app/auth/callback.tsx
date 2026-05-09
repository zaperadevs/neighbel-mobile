import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import * as Linking from 'expo-linking';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { isSafeRedirect } from '@/src/lib/auth-redirect';
import { supabase } from '@/src/integrations/supabase/client';

function safeNext(raw: string | undefined): string {
  const n = typeof raw === 'string' && raw.startsWith('/') ? raw : '/';
  return isSafeRedirect(n) ? n : '/';
}

function hashParams(url: string): URLSearchParams {
  const i = url.indexOf('#');
  if (i < 0) return new URLSearchParams();
  return new URLSearchParams(url.slice(i + 1));
}

export default function AuthCallbackScreen() {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const router = useRouter();
  const params = useLocalSearchParams<{ code?: string; next?: string }>();
  const [status, setStatus] = useState('Completing authentication');
  const finished = useRef(false);

  useEffect(() => {
    const next = safeNext(typeof params.next === 'string' ? params.next : undefined);
    const paramCode = typeof params.code === 'string' ? params.code : undefined;

    const complete = (path: string) => {
      if (finished.current) return;
      finished.current = true;
      if (path.includes('reset-password')) {
        router.replace('/reset-password' as never);
        return;
      }
      router.replace(path as never);
    };

    const fail = () => {
      if (finished.current) return;
      finished.current = true;
      setStatus('Authentication failed.');
      router.replace('/login' as never);
    };

    async function trySessionFromUrl(url: string) {
      if (finished.current) return false;
      const hp = hashParams(url);
      const at = hp.get('access_token');
      const rt = hp.get('refresh_token');
      if (at && rt) {
        const { error } = await supabase.auth.setSession({ access_token: at, refresh_token: rt });
        if (error) {
          fail();
          return;
        }
        complete(next);
        return true;
      }

      const parsed = Linking.parse(url);
      const qc = parsed.queryParams?.code;
      const codeFromUrl = Array.isArray(qc) ? qc[0] : qc;
      if (typeof codeFromUrl === 'string' && codeFromUrl.length > 0) {
        const { error } = await supabase.auth.exchangeCodeForSession(codeFromUrl);
        if (error) {
          fail();
          return;
        }
        complete(next);
        return true;
      }
      return false;
    }

    async function run() {
      if (paramCode) {
        const { error } = await supabase.auth.exchangeCodeForSession(paramCode);
        if (error) {
          fail();
          return;
        }
        complete(next);
        return;
      }

      const initial = await Linking.getInitialURL();
      if (initial && (await trySessionFromUrl(initial))) return;

      const { data: { session } } = await supabase.auth.getSession();
      if (session) complete(next);
      else {
        setStatus('Redirecting');
        if (!finished.current) {
          finished.current = true;
          router.replace('/login' as never);
        }
      }
    }

    void run();

    const sub = Linking.addEventListener('url', ({ url }) => {
      void (async () => {
        if (finished.current) return;
        await trySessionFromUrl(url);
      })();
    });

    return () => sub.remove();
  }, [params.code, params.next, router]);

  return (
    <View style={[styles.center, { backgroundColor: palette.background }]}>
      <ActivityIndicator size="large" />
      <Text style={{ color: palette.icon, marginTop: 12 }}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
});
