import { Stack } from 'expo-router';

import { AdminRoute } from '@/components/AdminRoute';

export default function AdminLayout() {
  return (
    <AdminRoute>
      <Stack screenOptions={{ headerShown: false }} />
    </AdminRoute>
  );
}
