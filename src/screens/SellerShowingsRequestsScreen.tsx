import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Link } from 'expo-router';

import { AllFeedbackSection } from '@/components/AllFeedbackSection';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { NavHeader } from '@/components/NavHeader';
import { NewFeedbackSection } from '@/components/NewFeedbackSection';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useAllSellerFeedback } from '@/hooks/useAllSellerFeedback';
import { useColorScheme } from '@/hooks/use-color-scheme';
import {
  useSellerAllShowingActions,
  useSellerAllShowings,
  type SellerShowingRequestAll,
} from '@/hooks/useSellerAllShowings';
import { useMarkListingFeedbackRead, useUnreadFeedback } from '@/hooks/useUnreadFeedback';
import { useToast } from '@/hooks/use-toast';
import { formatRequestedAt } from '@/src/lib/tour-date-utils';

function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(price);
}

function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(dateString));
}

function formatRelativeTime(dateString: string): string {
  const now = Date.now();
  const created = new Date(dateString).getTime();
  const diffMs = now - created;
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'Requested just now';
  if (diffMin < 60) return `Requested ${diffMin} minute${diffMin === 1 ? '' : 's'} ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `Requested ${diffHr} hour${diffHr === 1 ? '' : 's'} ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay === 1) return 'Requested yesterday';
  if (diffDay < 7) return `Requested ${diffDay} days ago`;
  return `Requested on ${new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(new Date(dateString))}`;
}

function toFeedbackEntries(
  list: { feedback_id: string; listing_id: string; listing_address: string; buyer_name: string; feeling: string; notes: string | null; created_at: string }[],
) {
  return list.map((e) => ({
    feedback_id: e.feedback_id,
    listing_id: e.listing_id,
    listing_address: e.listing_address,
    buyer_name: e.buyer_name,
    feeling: e.feeling,
    notes: e.notes,
    created_at: e.created_at,
  }));
}

export function SellerShowingsRequestsScreen() {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const insets = useSafeAreaInsets();
  const { profile } = useAuth();
  const { toast } = useToast();
  const { data: requests = [], isLoading } = useSellerAllShowings();
  const { sellerApprove, sellerDecline, fsboApprove, fsboDecline } = useSellerAllShowingActions();
  const { data: unreadFeedback = [], isLoading: unreadLoading } = useUnreadFeedback();
  const { data: allFeedback = [], isLoading: allFeedbackLoading } = useAllSellerFeedback();
  const markRead = useMarkListingFeedbackRead();

  const isFsbo = profile?.seller_type === 'for_sale_by_owner';
  const fsboNav = isFsbo ? 'for_sale_by_owner' : 'listing_agent';

  const terminalStatuses = ['withdrawn', 'canceled', 'declined'];

  const awaitingResponse = requests.filter((r) => {
    if (isFsbo) return r.status === 'pending';
    return r.status === 'pending_seller';
  });

  const awaitingAgent = isFsbo ? [] : requests.filter((r) => r.status === 'pending_agent');

  const scheduled = requests.filter((r) => r.status === 'approved');

  const closed = requests.filter((r) => terminalStatuses.includes(r.status));

  const renderTimes = (request: SellerShowingRequestAll) => {
    if (request.proposed_times && request.proposed_times.length > 0) {
      return request.proposed_times.map((slot, i) => (
        <Text key={`${i}-${slot.start_at}`} style={{ color: palette.icon, fontSize: 13 }}>
          Option {i + 1}: {formatRequestedAt(slot.start_at, request.requester_tz)}
        </Text>
      ));
    }
    return (
      <>
        <Text style={{ color: palette.icon, fontSize: 13 }}>Requested: {formatDate(request.requested_date)}</Text>
        {request.alternate_date ? (
          <Text style={{ color: palette.icon, fontSize: 13 }}>
            Alt: {formatDate(request.alternate_date)}
          </Text>
        ) : null}
      </>
    );
  };

  const handleApprove = async (request: SellerShowingRequestAll) => {
    try {
      if (isFsbo) {
        await fsboApprove.mutateAsync({ tourId: request.id, optionIndex: 0 });
        toast({ title: 'Tour approved', description: 'The buyer has been notified.' });
      } else {
        await sellerApprove.mutateAsync(request.id);
        toast({ title: 'Availability confirmed', description: 'Your agent can finalize the showing.' });
      }
    } catch {
      toast({ title: 'Error', description: 'Failed to approve. Try again.', variant: 'destructive' });
    }
  };

  const handleDecline = async (request: SellerShowingRequestAll) => {
    try {
      if (isFsbo) {
        await fsboDecline.mutateAsync(request.id);
      } else {
        await sellerDecline.mutateAsync(request.id);
      }
      toast({ title: 'Request declined', description: 'The buyer has been notified.' });
    } catch {
      toast({ title: 'Error', description: 'Failed to decline. Try again.', variant: 'destructive' });
    }
  };

  const RequestCard = ({
    request,
    showActions,
    badgeLabel,
    badgeVariant = 'secondary',
  }: {
    request: SellerShowingRequestAll;
    showActions?: boolean;
    badgeLabel: string;
    badgeVariant?: 'default' | 'secondary' | 'outline';
  }) => (
    <Card style={showActions ? { borderColor: `${palette.primary}44`, borderWidth: 1 } : undefined}>
      <CardContent style={styles.cardInner}>
        <View style={{ flex: 1, gap: 6 }}>
          <Text style={{ color: palette.icon, fontSize: 11 }} numberOfLines={2}>
            {request.listing_address} · {formatPrice(request.listing_price)}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <Text style={{ color: palette.text, fontWeight: '600' }}>{request.buyer_name}</Text>
            <Badge variant={badgeVariant}>{badgeLabel}</Badge>
          </View>
          <View style={{ gap: 4 }}>{renderTimes(request)}</View>
          {request.message ? (
            <Text style={{ color: palette.icon, fontSize: 13 }}>
              {'\u201c'}
              {request.message}
              {'\u201d'}
            </Text>
          ) : null}
          {request.status === 'approved' && request.confirmed_start_at ? (
            <Text style={{ color: palette.primary, fontSize: 13, fontWeight: '600' }}>
              Approved for: {formatRequestedAt(request.confirmed_start_at, request.requester_tz)}
            </Text>
          ) : null}
          <Text style={{ color: palette.icon, fontSize: 11 }}>{formatRelativeTime(request.created_at)}</Text>
        </View>
        {showActions ? (
          <View style={{ gap: 8, marginTop: 12 }}>
            <Button
              title={isFsbo ? 'Approve' : 'Confirm availability'}
              variant="hero"
              size="sm"
              onPress={() => void handleApprove(request)}
              disabled={sellerApprove.isPending || fsboApprove.isPending}
            />
            <Button
              title={isFsbo ? 'Decline' : 'Not available'}
              variant="outline"
              size="sm"
              onPress={() => void handleDecline(request)}
              disabled={sellerDecline.isPending || fsboDecline.isPending}
            />
          </View>
        ) : null}
      </CardContent>
    </Card>
  );

  return (
    <View style={[styles.root, { paddingTop: insets.top, backgroundColor: palette.background }]}>
      <NavHeader userRole="seller" sellerType={fsboNav} />
      {isLoading ? (
        <ActivityIndicator style={{ marginTop: 32 }} />
      ) : (
        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={[styles.h1, { color: palette.text }]}>Showing requests</Text>
          <Text style={{ color: palette.icon, marginTop: 8, marginBottom: 16 }}>
            {isFsbo
              ? 'Manage tour requests across all your listings.'
              : 'Review availability for your listings; your agent confirms final times.'}
          </Text>

          {!isFsbo ? (
            <>
              <NewFeedbackSection
                entries={toFeedbackEntries(unreadFeedback)}
                isLoading={unreadLoading}
                isPending={markRead.isPending}
                onMarkRead={(listingId) => void markRead.mutateAsync(listingId)}
              />
              <AllFeedbackSection
                entries={toFeedbackEntries(allFeedback)}
                isLoading={allFeedbackLoading}
                isPending={markRead.isPending}
                onMarkRead={(listingId) => void markRead.mutateAsync(listingId)}
              />
            </>
          ) : null}

          <Text style={[styles.h2, { color: palette.text }]}>
            {isFsbo ? 'Awaiting your response' : 'Awaiting your availability'} ({awaitingResponse.length})
          </Text>
          {awaitingResponse.length === 0 ? (
            <Card style={{ marginBottom: 24 }}>
              <CardContent style={styles.emptyBox}>
                <Text style={{ color: palette.text, fontWeight: '600' }}>
                  No requests awaiting your {isFsbo ? 'response' : 'availability'}.
                </Text>
                <Text style={{ color: palette.icon, marginTop: 6, textAlign: 'center' }}>
                  When buyers request showings, they will appear here.
                </Text>
              </CardContent>
            </Card>
          ) : (
            <View style={{ gap: 12, marginBottom: 24 }}>
              {awaitingResponse.map((r) => (
                <RequestCard
                  key={r.id}
                  request={r}
                  showActions
                  badgeLabel={isFsbo ? 'Pending' : 'Awaiting your availability'}
                />
              ))}
            </View>
          )}

          {!isFsbo && awaitingAgent.length > 0 ? (
            <>
              <Text style={[styles.h2, { color: palette.text }]}>
                Awaiting agent confirmation ({awaitingAgent.length})
              </Text>
              <View style={{ gap: 12, marginBottom: 24 }}>
                {awaitingAgent.map((r) => (
                  <RequestCard key={r.id} request={r} badgeLabel="Awaiting agent confirmation" />
                ))}
              </View>
            </>
          ) : null}

          {scheduled.length > 0 ? (
            <>
              <Text style={[styles.h2, { color: palette.text }]}>Scheduled ({scheduled.length})</Text>
              <View style={{ gap: 12, marginBottom: 24 }}>
                {scheduled.map((r) => (
                  <RequestCard key={r.id} request={r} badgeLabel="Confirmed" badgeVariant="default" />
                ))}
              </View>
            </>
          ) : null}

          {closed.length > 0 ? (
            <>
              <Text style={[styles.h2, { color: palette.text }]}>Closed ({closed.length})</Text>
              <View style={{ gap: 12, marginBottom: 32 }}>
                {closed.map((r) => (
                  <RequestCard
                    key={r.id}
                    request={r}
                    badgeLabel={
                      r.status === 'withdrawn'
                        ? 'Withdrawn by buyer'
                        : r.status === 'canceled'
                          ? 'Canceled by buyer'
                          : 'Declined'
                    }
                  />
                ))}
              </View>
            </>
          ) : null}

          <Link href="/seller/listings" asChild>
            <Text style={{ color: palette.primary, fontWeight: '600', marginBottom: 24 }}>Back to listings</Text>
          </Link>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 40 },
  h1: { fontSize: 26, fontWeight: '700' },
  h2: { fontSize: 17, fontWeight: '600', marginBottom: 12 },
  cardInner: { paddingVertical: 14, gap: 8 },
  emptyBox: { paddingVertical: 24, alignItems: 'center' },
});
