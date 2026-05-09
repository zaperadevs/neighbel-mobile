import { supabase } from '@/src/integrations/supabase/client';

export async function logCommunicationAudit(params: {
  eventType: string;
  listingId?: string;
  sellerUserId?: string;
  agentUserId?: string;
  messageId?: string;
  actorUserId: string;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  try {
    const { data: session } = await supabase.auth.getSession();
    if (!session.session) return;
    const { error } = await supabase.functions.invoke('log-communication-audit', { body: params });
    if (error) console.warn('log-communication-audit:', error.message);
  } catch (e) {
    console.warn('Audit logging failed:', e);
  }
}
