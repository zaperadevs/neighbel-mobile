import { useQuery } from '@tanstack/react-query';

import { supabase } from '@/src/integrations/supabase/client';

export type AdminUserRow = {
  id: string;
  email: string;
  full_name: string | null;
  role: string;
  seller_type: string | null;
  status: string;
  status_reason: string | null;
  status_updated_at: string | null;
  created_at: string;
};

export function useAdminUsers() {
  return useQuery({
    queryKey: ['admin-users'],
    queryFn: async (): Promise<AdminUserRow[]> => {
      const res = await supabase.functions.invoke<{ users?: AdminUserRow[] }>('admin-update-user-status', {
        method: 'GET',
      });
      if (res.error) throw new Error(res.error.message);
      return res.data?.users ?? [];
    },
  });
}
