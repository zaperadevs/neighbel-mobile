import { useQuery } from '@tanstack/react-query';

import { supabase } from '@/src/integrations/supabase/client';

export type UnverifiedFsboRow = {
  user_id: string;
  email: string;
  full_name: string | null;
  created_at: string;
};

export function useAdminUnverifiedFsbo(enabled: boolean) {
  return useQuery({
    queryKey: ['admin-unverified-fsbo'],
    queryFn: async (): Promise<UnverifiedFsboRow[]> => {
      const res = await supabase.functions.invoke<{ users?: UnverifiedFsboRow[] }>('admin-list-unverified-fsbo', {
        method: 'GET',
      });
      if (res.error) throw new Error(res.error.message);
      return res.data?.users ?? [];
    },
    enabled,
    staleTime: 0,
    gcTime: 0,
  });
}
