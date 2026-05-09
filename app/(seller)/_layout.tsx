import { Stack } from 'expo-router';

import { ProtectedRoute } from '@/components/ProtectedRoute';

export default function SellerRoleLayout() {
  return (
    <ProtectedRoute allowedRoles={['seller']}>
      <Stack screenOptions={{ headerShown: false }} />
    </ProtectedRoute>
  );
}
