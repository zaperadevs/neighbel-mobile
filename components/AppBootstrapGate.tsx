import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { usePathname, useRouter } from 'expo-router';

import { useAuth } from '@/contexts/AuthContext';

const STORAGE_KEY = 'lastRoute';

const EXCLUDED_ROUTES = [
  '/login',
  '/signup',
  '/forgot-password',
  '/reset-password',
  '/auth/callback',
  '/verify-email',
  '/account/delete',
  '/privacy',
  '/terms',
  '/faq',
];

function isExcluded(path: string) {
  return EXCLUDED_ROUTES.some((r) => path === r || path.startsWith(`${r}/`));
}

export function AppBootstrapGate({ children }: { children: ReactNode }) {
  const { isLoading, user, profile, isAdmin, getRedirectPath } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (isLoading || !user) return;
    if (isExcluded(pathname) || pathname === '/') return;
    AsyncStorage.setItem(STORAGE_KEY, pathname).catch(() => {});
  }, [pathname, isLoading, user]);

  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      setReady(true);
      return;
    }

    if (pathname !== '/') {
      setReady(true);
      return;
    }

    AsyncStorage.getItem(STORAGE_KEY)
      .then((lastPath) => {
        if (lastPath && lastPath !== '/' && !isExcluded(lastPath)) {
          router.replace(lastPath as never);
        } else {
          const defaultPath = getRedirectPath(profile, isAdmin);
          if (defaultPath && defaultPath !== '/login') {
            router.replace(defaultPath as never);
          }
        }
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, [isLoading, user, profile, isAdmin, pathname, router, getRedirectPath]);

  if (!ready) {
    return (
      <View style={styles.boot}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  boot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
