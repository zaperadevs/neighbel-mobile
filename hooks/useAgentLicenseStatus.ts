import { useQuery } from '@tanstack/react-query';

import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/src/integrations/supabase/client';

export type LicenseStatus = 'unverified' | 'pending' | 'verified' | 'rejected';

type SubmissionDbStatus = 'pending' | 'approved' | 'rejected';

interface AgentLicenseSubmission {
  id: string;
  agent_user_id: string;
  license_number: string;
  license_state_issued: string;
  license_brokerage: string | null;
  status: SubmissionDbStatus;
  rejected_reason: string | null;
  submitted_at: string;
  reviewed_at: string | null;
  reviewed_by: string | null;
}

function mapToLegacyStatus(dbStatus: SubmissionDbStatus | null | undefined): LicenseStatus {
  if (dbStatus === 'approved') return 'verified';
  if (dbStatus === 'rejected') return 'rejected';
  if (dbStatus === 'pending') return 'pending';
  return 'unverified';
}

export function useAgentLicenseStatus() {
  const { user, profile } = useAuth();

  const query = useQuery({
    queryKey: ['agent-license-status', user?.id],
    queryFn: async (): Promise<AgentLicenseSubmission | null> => {
      if (!user?.id) return null;
      const { data, error } = await supabase
        .from('agent_license_submissions')
        .select('*')
        .eq('agent_user_id', user.id)
        .order('submitted_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data as AgentLicenseSubmission | null;
    },
    enabled: !!user?.id && profile?.role === 'agent',
    staleTime: 0,
    gcTime: 120000,
  });

  const legacyStatus = mapToLegacyStatus(query.data?.status);
  const isVerified = query.data?.status === 'approved';

  return {
    ...query,
    licenseStatus: legacyStatus,
    licenseNumber: query.data?.license_number ?? null,
    licenseStateIssued: query.data?.license_state_issued ?? null,
    licenseBrokerage: query.data?.license_brokerage ?? null,
    licenseVerifiedAt: query.data?.reviewed_at ?? null,
    licenseRejectedReason: query.data?.rejected_reason ?? null,
    isVerified,
    canCreateListings: isVerified,
  };
}
