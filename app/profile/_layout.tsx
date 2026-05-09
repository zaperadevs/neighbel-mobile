import { Stack } from 'expo-router';

import { ProtectedRoute } from '@/components/ProtectedRoute';

export default function ProfileLayout() {
  return (
    <ProtectedRoute allowedRoles={['buyer', 'agent', 'seller']}>
      <Stack screenOptions={{ headerShown: false }} />
    </ProtectedRoute>
  );
}
