import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect } from 'react';
import { usePathname, useRouter } from 'expo-router';

import { useAuth } from '@/contexts/AuthContext';

const KEY = 'lastRoute';

const EXCLUDED = [
  '/login',
  '/signup',
  '/forgot-password',
  '/reset-password',
  '/auth/callback',
  '/verify-email',
  '/privacy',
  '/terms',
  '/faq',
];

export function useRouteRestoration() {
  const { isLoading, profile, user, isAdmin } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (isLoading || !user) return;
    if (EXCLUDED.some((r) => pathname === r || pathname.startsWith(`${r}/`)) || pathname === '/') return;
    AsyncStorage.setItem(KEY, pathname).catch(() => {});
  }, [pathname, isLoading, user]);

  useEffect(() => {
    if (isLoading || !user || pathname !== '/') return;

    AsyncStorage.getItem(KEY)
      .then((last) => {
        if (last && last !== '/') {
          router.replace(last as never);
        }
      })
      .catch(() => {});
  }, [isLoading, user, pathname, router, profile?.role, isAdmin]);
}
