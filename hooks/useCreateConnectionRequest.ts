import { useMutation, useQueryClient } from '@tanstack/react-query';

import { supabase } from '@/src/integrations/supabase/client';

export type CreateConnectionRequestResult = {
  success: boolean;
  connectionId: string;
  status: 'pending' | 'active';
  isExisting: boolean;
};

export function useCreateConnectionRequest() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({
      agentUserId,
      context,
    }: {
      agentUserId: string;
      context?: string;
    }): Promise<CreateConnectionRequestResult> => {
      const { data, error } = await supabase.functions.invoke('create-connection-request', {
        body: { agentUserId, context },
      });

      if (error) {
        console.error('Error creating connection request:', error);
        throw new Error(error.message || 'Failed to create connection request');
      }

      const body = data as {
        code?: string;
        message?: string;
        success?: boolean;
        error?: string;
      };

      if (body?.code === 'EMAIL_NOT_VERIFIED') {
        const err = new Error(body.message || 'Verify your email to continue.');
        (err as Error & { code?: string }).code = 'EMAIL_NOT_VERIFIED';
        throw err;
      }

      if (!body?.success) {
        throw new Error(body?.error || 'Failed to create connection request');
      }

      return data as CreateConnectionRequestResult;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['buyer-connections'] });
      void queryClient.invalidateQueries({ queryKey: ['connections'] });
      void queryClient.invalidateQueries({ queryKey: ['connection-status'] });
    },
  });

  return {
    createConnectionRequest: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.error,
  };
}
