import { Stack } from 'expo-router';

import { ProtectedRoute } from '@/components/ProtectedRoute';

export default function AgentRoleLayout() {
  return (
    <ProtectedRoute allowedRoles={['agent']}>
      <Stack screenOptions={{ headerShown: false }} />
    </ProtectedRoute>
  );
}
