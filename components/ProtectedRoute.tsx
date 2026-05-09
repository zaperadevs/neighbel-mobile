import type { ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Redirect, Slot, usePathname } from 'expo-router';

import { useAuth } from '@/contexts/AuthContext';

import type { UserRole } from '@/src/lib/types';

const ADMIN_INSPECTION_PREFIXES = ['/agent/', '/owner/', '/listing/'];

export type ProtectedRouteProps = {
  allowedRoles?: UserRole[];
  children?: ReactNode;
};

export function ProtectedRoute({ allowedRoles, children }: ProtectedRouteProps) {
  const { user, profile, isLoading, isAdmin, getRedirectPath } = useAuth();
  const pathname = usePathname();

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!user) {
    const redirectParam = pathname !== '/' ? `?redirect=${encodeURIComponent(pathname)}` : '';
    return <Redirect href={`/login${redirectParam}` as never} />;
  }

  if (isAdmin && ADMIN_INSPECTION_PREFIXES.some((p) => pathname.startsWith(p))) {
    return children ? <>{children}</> : <Slot />;
  }

  if (allowedRoles && profile && !allowedRoles.includes(profile.role)) {
    return <Redirect href={getRedirectPath() as never} />;
  }

  return children ? <>{children}</> : <Slot />;
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
