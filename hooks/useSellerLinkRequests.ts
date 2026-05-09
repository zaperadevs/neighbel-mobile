import { useCallback, useEffect, useState } from 'react';

import { supabase } from '@/src/integrations/supabase/client';

export interface SellerLinkRequest {
  id: string;
  listing_id: string;
  agent_user_id: string;
  seller_email: string;
  status: string;
  requested_at: string;
  expires_at: string;
}

export function useSellerLinkRequests(listingIds: string[]) {
  const [requests, setRequests] = useState<Record<string, SellerLinkRequest>>({});
  const [isLoading, setIsLoading] = useState(false);

  const idsKey = listingIds.join(',');

  const fetchRequests = useCallback(async () => {
    if (!listingIds.length) {
      setRequests({});
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('seller_listing_link_requests')
        .select('id, listing_id, agent_user_id, seller_email, status, requested_at, expires_at')
        .in('listing_id', listingIds)
        .eq('status', 'pending')
        .gt('expires_at', new Date().toISOString());

      if (error) {
        console.error('Error fetching link requests:', error);
        return;
      }

      const requestsMap: Record<string, SellerLinkRequest> = {};
      data?.forEach((req) => {
        if (!requestsMap[req.listing_id]) {
          requestsMap[req.listing_id] = req as SellerLinkRequest;
        }
      });
      setRequests(requestsMap);
    } catch (err) {
      console.error('Error in fetchRequests:', err);
    } finally {
      setIsLoading(false);
    }
  }, [idsKey, listingIds]);

  useEffect(() => {
    void fetchRequests();
  }, [fetchRequests]);

  const cancelRequest = async (requestId: string) => {
    try {
      const { data: currentRequest, error: fetchError } = await supabase
        .from('seller_listing_link_requests')
        .select('status')
        .eq('id', requestId)
        .maybeSingle();

      if (fetchError) throw fetchError;

      if (!currentRequest) {
        await fetchRequests();
        return { success: true as const, status: 'none' as const };
      }

      if (currentRequest.status === 'canceled') {
        await fetchRequests();
        return { success: true as const, status: 'canceled' as const };
      }

      if (currentRequest.status === 'expired') {
        await fetchRequests();
        return { success: true as const, status: 'expired' as const };
      }

      if (currentRequest.status === 'approved') {
        await fetchRequests();
        return { success: false as const, error: 'Request already accepted', status: 'approved' as const };
      }

      if (currentRequest.status !== 'pending') {
        await fetchRequests();
        return {
          success: false as const,
          error: `Cannot cancel request with status: ${currentRequest.status}`,
        };
      }

      const { error } = await supabase
        .from('seller_listing_link_requests')
        .update({
          status: 'canceled',
          declined_at: new Date().toISOString(),
        })
        .eq('id', requestId)
        .eq('status', 'pending');

      if (error) throw error;

      await fetchRequests();
      return { success: true as const, status: 'canceled' as const };
    } catch (err) {
      console.error('Error canceling request:', err);
      return { success: false as const, error: 'Failed to cancel request. Please try again.' };
    }
  };

  const sendRequest = async (listingId: string, sellerEmail: string) => {
    try {
      const { data, error } = await supabase.functions.invoke('send-seller-link-request', {
        body: { listingId, sellerEmail },
      });

      if (error || !data?.ok) {
        console.error('Error sending link request:', error, data);
        return {
          success: false as const,
          error: (data as { message?: string })?.message || 'Failed to send request.',
          code: (data as { code?: string })?.code,
        };
      }

      await fetchRequests();
      return { success: true as const, requestId: (data as { requestId?: string }).requestId };
    } catch (err) {
      console.error('Error in sendRequest:', err);
      return { success: false as const, error: 'Failed to send request. Please try again.' };
    }
  };

  return {
    requests,
    isLoading,
    refetch: fetchRequests,
    cancelRequest,
    sendRequest,
  };
}
