import { useCallback, useEffect, useState } from 'react';

import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/src/integrations/supabase/client';

export interface Connection {
  id: string;
  created_at: string;
  buyer_user_id: string;
  agent_user_id: string;
  status: 'pending' | 'active' | 'declined' | 'pending_decline' | 'blocked';
  acted_at: string | null;
  declined_effective_at: string | null;
  last_actor_user_id: string | null;
  context: string | null;
  pending_action: 'accept' | 'decline' | 'block' | null;
  action_token: string | null;
  blocked_at: string | null;
  buyer_profile?: { id: string; full_name: string | null } | null;
}

export function useConnections() {
  const { user } = useAuth();
  const [connections, setConnections] = useState<Connection[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchConnections = useCallback(async () => {
    if (!user) {
      setConnections([]);
      setIsLoading(false);
      return;
    }
    try {
      setIsLoading(true);
      const { data, error: fetchError } = await supabase
        .from('connections')
        .select('*')
        .eq('agent_user_id', user.id)
        .in('status', ['pending', 'active', 'pending_decline']);
      if (fetchError) throw fetchError;
      if (!data?.length) {
        setConnections([]);
        setError(null);
        return;
      }
      const buyerIds = [...new Set(data.map((c) => c.buyer_user_id))];
      const { data: profiles } = await supabase.from('profiles').select('id, full_name').in('id', buyerIds);
      const profileMap = new Map((profiles || []).map((p) => [p.id, p]));
      setConnections(
        data.map((conn) => ({
          id: conn.id,
          created_at: conn.created_at,
          buyer_user_id: conn.buyer_user_id,
          agent_user_id: conn.agent_user_id,
          status: conn.status as Connection['status'],
          acted_at: conn.acted_at,
          declined_effective_at: conn.declined_effective_at,
          last_actor_user_id: conn.last_actor_user_id,
          context: conn.context,
          pending_action: conn.pending_action as Connection['pending_action'],
          action_token: conn.action_token,
          blocked_at: conn.blocked_at,
          buyer_profile: profileMap.get(conn.buyer_user_id) || null,
        })),
      );
      setError(null);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err : new Error('Failed to fetch connections'));
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void fetchConnections();
  }, [fetchConnections]);

  const acceptConnection = useCallback(
    async (connectionId: string, token: string): Promise<{ success: boolean; error?: string }> => {
      if (!user) return { success: false, error: 'Not authenticated' };
      const expiresAt = new Date(Date.now() + 8000).toISOString();
      setConnections((prev) =>
        prev.map((conn) =>
          conn.id === connectionId
            ? { ...conn, pending_action: 'accept', declined_effective_at: expiresAt, action_token: token }
            : conn,
        ),
      );
      try {
        const { error: updateError } = await supabase
          .from('connections')
          .update({
            pending_action: 'accept',
            declined_effective_at: expiresAt,
            action_token: token,
            last_actor_user_id: user.id,
          })
          .eq('id', connectionId)
          .eq('agent_user_id', user.id);
        if (updateError) throw updateError;
        return { success: true };
      } catch {
        await fetchConnections();
        return { success: false, error: 'Failed to accept connection.' };
      }
    },
    [user, fetchConnections],
  );

  const declineConnection = useCallback(
    async (connectionId: string, token: string): Promise<{ success: boolean; error?: string }> => {
      if (!user) return { success: false, error: 'Not authenticated' };
      const expiresAt = new Date(Date.now() + 8000).toISOString();
      setConnections((prev) =>
        prev.map((conn) =>
          conn.id === connectionId
            ? { ...conn, pending_action: 'decline', declined_effective_at: expiresAt, action_token: token }
            : conn,
        ),
      );
      try {
        const { error: updateError } = await supabase
          .from('connections')
          .update({
            pending_action: 'decline',
            declined_effective_at: expiresAt,
            action_token: token,
            last_actor_user_id: user.id,
          })
          .eq('id', connectionId)
          .eq('agent_user_id', user.id);
        if (updateError) throw updateError;
        return { success: true };
      } catch {
        await fetchConnections();
        return { success: false, error: 'Failed to decline connection.' };
      }
    },
    [user, fetchConnections],
  );

  const undoConnectionAction = useCallback(
    async (connectionId: string): Promise<{ success: boolean; error?: string }> => {
      if (!user) return { success: false, error: 'Not authenticated' };
      setConnections((prev) =>
        prev.map((conn) =>
          conn.id === connectionId
            ? { ...conn, pending_action: null, declined_effective_at: null, action_token: null }
            : conn,
        ),
      );
      try {
        const { error: updateError } = await supabase
          .from('connections')
          .update({ pending_action: null, declined_effective_at: null, action_token: null })
          .eq('id', connectionId)
          .eq('agent_user_id', user.id);
        if (updateError) throw updateError;
        return { success: true };
      } catch {
        await fetchConnections();
        return { success: false, error: 'Failed to undo.' };
      }
    },
    [user, fetchConnections],
  );

  const blockBuyer = useCallback(
    async (connectionId: string): Promise<{ success: boolean; error?: string }> => {
      if (!user) return { success: false, error: 'Not authenticated' };
      setConnections((prev) => prev.filter((conn) => conn.id !== connectionId));
      try {
        const { error: updateError } = await supabase
          .from('connections')
          .update({
            status: 'blocked',
            blocked_at: new Date().toISOString(),
            acted_at: new Date().toISOString(),
            last_actor_user_id: user.id,
            pending_action: null,
            action_token: null,
            declined_effective_at: null,
          })
          .eq('id', connectionId)
          .eq('agent_user_id', user.id);
        if (updateError) throw updateError;
        return { success: true };
      } catch {
        await fetchConnections();
        return { success: false, error: 'Failed to block buyer.' };
      }
    },
    [user, fetchConnections],
  );

  const finalizeConnection = useCallback(
    async (connectionId: string, token: string): Promise<{ success: boolean; error?: string }> => {
      try {
        const { error: fnErr } = await supabase.functions.invoke('finalize-pending-actions', {
          body: { kind: 'connection', id: connectionId, token },
        });
        if (fnErr) throw fnErr;
        await fetchConnections();
        return { success: true };
      } catch {
        return { success: false, error: 'Failed to finalize connection action.' };
      }
    },
    [fetchConnections],
  );

  const finalizeAllPending = useCallback(async () => {
    try {
      await supabase.functions.invoke('finalize-pending-actions', { body: { finalizeAll: true } });
      await fetchConnections();
    } catch (e) {
      console.error(e);
    }
  }, [fetchConnections]);

  const pendingConnections = connections.filter(
    (c) => c.status === 'pending' && !c.pending_action && !c.blocked_at,
  );
  const activeConnections = connections.filter(
    (c) =>
      (c.status === 'active' || (c.status === 'pending' && c.pending_action === 'accept')) && !c.blocked_at,
  );

  return {
    connections,
    pendingConnections,
    activeConnections,
    isLoading,
    error,
    acceptConnection,
    declineConnection,
    blockBuyer,
    undoConnectionAction,
    finalizeConnection,
    finalizeAllPending,
    refetch: fetchConnections,
  };
}
