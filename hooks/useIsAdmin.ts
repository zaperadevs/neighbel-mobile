import { useAuth } from '@/contexts/AuthContext';

export function useIsAdmin(): boolean {
  const { isAdmin } = useAuth();
  return isAdmin;
}
