import { Stack } from 'expo-router';

import { ProtectedRoute } from '@/components/ProtectedRoute';

export default function BuyerLayout() {
  return (
    <ProtectedRoute allowedRoles={['buyer']}>
      <Stack screenOptions={{ headerShown: false }} />
    </ProtectedRoute>
  );
}
