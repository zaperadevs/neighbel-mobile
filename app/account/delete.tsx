import { ProtectedRoute } from '@/components/ProtectedRoute';
import { AccountDeleteScreen } from '@/src/screens/AccountDeleteScreen';

export default function AccountDeleteRoute() {
  return (
    <ProtectedRoute allowedRoles={['buyer', 'agent', 'seller']}>
      <AccountDeleteScreen />
    </ProtectedRoute>
  );
}
