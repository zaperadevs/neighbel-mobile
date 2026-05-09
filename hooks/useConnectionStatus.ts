import { useQuery } from '@tanstack/react-query';

import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/src/integrations/supabase/client';

export type ConnectionStatusValue = 'none' | 'pending' | 'active' | 'declined' | 'blocked';

export function useConnectionStatus(otherUserId: string | undefined) {
  const { user } = useAuth();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['connection-status', user?.id, otherUserId],
    queryFn: async (): Promise<{ status: ConnectionStatusValue; connectionId: string | null }> => {
      if (!user?.id || !otherUserId) {
        return { status: 'none', connectionId: null };
      }

      const { data: connection, error } = await supabase
        .from('connections')
        .select('id, status, blocked_at')
        .eq('buyer_user_id', user.id)
        .eq('agent_user_id', otherUserId)
        .maybeSingle();

      if (error) {
        console.error('Error fetching connection status:', error);
        return { status: 'none', connectionId: null };
      }

      if (!connection) {
        return { status: 'none', connectionId: null };
      }

      if (connection.blocked_at) {
        return { status: 'blocked', connectionId: connection.id };
      }

      const statusMap: Record<string, ConnectionStatusValue> = {
        pending: 'pending',
        active: 'active',
        declined: 'declined',
        pending_decline: 'pending',
        blocked: 'blocked',
      };

      return {
        status: statusMap[connection.status] || 'none',
        connectionId: connection.id,
      };
    },
    enabled: !!user?.id && !!otherUserId,
    staleTime: 5000,
  });

  return {
    status: data?.status ?? 'none',
    connectionId: data?.connectionId ?? null,
    isLoading,
    refetch,
  };
}
