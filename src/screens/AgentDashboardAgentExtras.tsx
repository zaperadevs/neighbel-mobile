import { useEffect, useRef, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Colors } from '@/constants/theme';
import { useAllAgentFeedback } from '@/hooks/useAllAgentFeedback';
import { useConnections } from '@/hooks/useConnections';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useRescheduleTour } from '@/hooks/useRescheduleTour';
import { useSellerLinkRequests } from '@/hooks/useSellerLinkRequests';
import { useToast } from '@/hooks/use-toast';
import { useTourRequests } from '@/hooks/useTourRequests';
import { randomActionToken } from '@/src/lib/random-token';

const FINALIZE_MS = 8000;

export function AgentDashboardAgentExtras({ listingIds }: { listingIds: string[] }) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const { toast } = useToast();
  const finalizeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingRef = useRef<{ kind: 'connection' | 'tour'; id: string; token: string } | null>(null);
  const [showUndo, setShowUndo] = useState(false);

  const {
    pendingConnections,
    activeConnections,
    isLoading: connLoading,
    acceptConnection,
    declineConnection,
    finalizeConnection,
    finalizeAllPending,
    blockBuyer,
    undoConnectionAction,
    refetch: refetchConn,
  } = useConnections();

  const {
    pendingTours,
    pendingSellerTours,
    isLoading: tourLoading,
    approveTour,
    declineTour,
    finalizeTour,
    undoTourAction,
    refetch: refetchTours,
  } = useTourRequests();

  const { proposeAlternateTimes, acceptProposedTime, isSubmitting: rescheduleBusy } = useRescheduleTour();
  const { requests: linkRequestsByListing, isLoading: linkReqLoading, cancelRequest } =
    useSellerLinkRequests(listingIds);
  const { data: agentFeedback = [], isLoading: feedbackLoading } = useAllAgentFeedback();

  useEffect(() => {
    void finalizeAllPending();
  }, [finalizeAllPending]);

  useEffect(() => {
    return () => {
      if (finalizeTimerRef.current) clearTimeout(finalizeTimerRef.current);
    };
  }, []);

  const clearFinalizeTimer = () => {
    if (finalizeTimerRef.current) {
      clearTimeout(finalizeTimerRef.current);
      finalizeTimerRef.current = null;
    }
  };

  const scheduleFinalize = (kind: 'connection' | 'tour', id: string, token: string) => {
    clearFinalizeTimer();
    pendingRef.current = { kind, id, token };
    setShowUndo(true);
    finalizeTimerRef.current = setTimeout(() => {
      if (kind === 'connection') {
        void finalizeConnection(id, token).then(() => void refetchConn());
      } else {
        void finalizeTour(id, token).then(() => void refetchTours());
      }
      pendingRef.current = null;
      setShowUndo(false);
      finalizeTimerRef.current = null;
    }, FINALIZE_MS);
  };

  const onUndo = () => {
    clearFinalizeTimer();
    const p = pendingRef.current;
    pendingRef.current = null;
    setShowUndo(false);
    if (!p) return;
    if (p.kind === 'connection') void undoConnectionAction(p.id);
    else void undoTourAction(p.id);
  };

  const linkRequestRows = Object.values(linkRequestsByListing);

  return (
    <View style={{ paddingHorizontal: 16, gap: 16, marginBottom: 8 }}>
      {showUndo ? (
        <View style={[styles.undoBar, { borderColor: palette.border, backgroundColor: palette.card }]}>
          <Text style={{ color: palette.text, flex: 1, fontSize: 14 }}>
            Finalizing in {FINALIZE_MS / 1000}s…
          </Text>
          <Button title="Undo" size="sm" variant="outline" onPress={() => onUndo()} />
        </View>
      ) : null}

      <View style={[styles.card, { borderColor: palette.border, backgroundColor: palette.card }]}>
        <Text style={[styles.h, { color: palette.text }]}>Pending seller link requests</Text>
        {linkReqLoading ? (
          <Text style={{ color: palette.icon }}>Loading…</Text>
        ) : linkRequestRows.length === 0 ? (
          <Text style={{ color: palette.icon, fontSize: 14 }}>No pending link emails.</Text>
        ) : (
          linkRequestRows.map((req) => (
            <View key={req.id} style={styles.row}>
              <Text style={{ color: palette.text, flex: 1 }} numberOfLines={2}>
                {req.seller_email}
              </Text>
              <Button
                title="Cancel invite"
                size="sm"
                variant="outline"
                onPress={async () => {
                  const r = await cancelRequest(req.id);
                  if (!r.success && 'error' in r && r.error) {
                    toast({ title: 'Error', description: r.error, variant: 'destructive' });
                  }
                }}
              />
            </View>
          ))
        )}
      </View>

      <View style={[styles.card, { borderColor: palette.border, backgroundColor: palette.card }]}>
        <Text style={[styles.h, { color: palette.text }]}>Tour feedback</Text>
        {feedbackLoading ? (
          <Text style={{ color: palette.icon }}>Loading…</Text>
        ) : agentFeedback.length === 0 ? (
          <Text style={{ color: palette.icon, fontSize: 14 }}>No feedback yet.</Text>
        ) : (
          agentFeedback.slice(0, 5).map((f) => (
            <View key={f.feedback_id} style={{ marginBottom: 8 }}>
              <Text style={{ color: palette.text, fontWeight: '600' }} numberOfLines={1}>
                {f.buyer_name} · {f.feeling}
              </Text>
              <Text style={{ color: palette.icon, fontSize: 12 }} numberOfLines={1}>
                {f.listing_address}
              </Text>
              {f.notes ? (
                <Text style={{ color: palette.icon, fontSize: 13, marginTop: 2 }} numberOfLines={2}>
                  {f.notes}
                </Text>
              ) : null}
            </View>
          ))
        )}
      </View>

      <View style={[styles.card, { borderColor: palette.border, backgroundColor: palette.card }]}>
        <Text style={[styles.h, { color: palette.text }]}>Connection requests</Text>
        {connLoading ? (
          <Text style={{ color: palette.icon }}>Loading...</Text>
        ) : pendingConnections.length === 0 ? (
          <Text style={{ color: palette.icon, fontSize: 14 }}>No pending requests.</Text>
        ) : (
          pendingConnections.map((c) => (
            <View key={c.id} style={styles.row}>
              <Text style={{ color: palette.text, flex: 1 }} numberOfLines={2}>
                {c.buyer_profile?.full_name || 'Buyer'}
              </Text>
              <View style={styles.rowBtns}>
                <Button
                  title="Accept"
                  size="sm"
                  variant="hero"
                  onPress={async () => {
                    const token = randomActionToken();
                    const r = await acceptConnection(c.id, token);
                    if (!r.success) {
                      toast({ title: 'Error', description: r.error, variant: 'destructive' });
                      return;
                    }
                    scheduleFinalize('connection', c.id, token);
                  }}
                />
                <Button
                  title="Decline"
                  size="sm"
                  variant="outline"
                  onPress={async () => {
                    const token = randomActionToken();
                    const r = await declineConnection(c.id, token);
                    if (!r.success) {
                      toast({ title: 'Error', description: r.error, variant: 'destructive' });
                      return;
                    }
                    scheduleFinalize('connection', c.id, token);
                  }}
                />
                <Button
                  title="Block"
                  size="sm"
                  variant="destructive"
                  onPress={() =>
                    Alert.alert('Block buyer?', 'They cannot connect again.', [
                      { text: 'Cancel', style: 'cancel' },
                      { text: 'Block', style: 'destructive', onPress: () => void blockBuyer(c.id) },
                    ])
                  }
                />
              </View>
            </View>
          ))
        )}
        {activeConnections.length > 0 ? (
          <Text style={{ color: palette.icon, fontSize: 12, marginTop: 8 }}>
            {activeConnections.length} active connection(s)
          </Text>
        ) : null}
      </View>

      <View style={[styles.card, { borderColor: palette.border, backgroundColor: palette.card }]}>
        <Text style={[styles.h, { color: palette.text }]}>Tour requests</Text>
        {tourLoading ? (
          <Text style={{ color: palette.icon }}>Loading...</Text>
        ) : pendingTours.length === 0 && pendingSellerTours.length === 0 ? (
          <Text style={{ color: palette.icon, fontSize: 14 }}>No pending tours.</Text>
        ) : (
          <>
            {pendingSellerTours.map((t) => (
              <Text key={t.id} style={{ color: palette.icon, fontSize: 13, marginBottom: 6 }}>
                Waiting on seller: {t.listing?.address_line1 ?? t.listing_id}
              </Text>
            ))}
            {pendingTours.map((t) => {
              const buyerProposal =
                t.status === 'reschedule_proposed' && t.active_proposal?.proposed_by === 'buyer';
              const waitingOnBuyer =
                t.status === 'reschedule_proposed' && t.active_proposal?.proposed_by === 'agent';
              const firstSlot = t.active_proposal?.proposed_options?.[0];
              return (
                <View key={t.id} style={styles.row}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: palette.text }} numberOfLines={1}>
                      {t.listing?.address_line1 ?? 'Listing'}
                    </Text>
                    <Text style={{ color: palette.icon, fontSize: 12 }}>
                      {t.buyer_profile?.full_name || 'Buyer'}
                    </Text>
                  </View>
                  <View style={styles.rowBtns}>
                    {waitingOnBuyer ? (
                      <Text style={{ color: palette.icon, fontSize: 12, flex: 1 }}>
                        Waiting on buyer to respond to suggested times.
                      </Text>
                    ) : buyerProposal && firstSlot ? (
                      <Button
                        title="Accept time"
                        size="sm"
                        variant="hero"
                        disabled={rescheduleBusy}
                        onPress={async () => {
                          const r = await acceptProposedTime(t.id, firstSlot);
                          if (!r.success) {
                            toast({ title: 'Error', description: r.error, variant: 'destructive' });
                            return;
                          }
                          toast({ title: 'Tour approved' });
                          void refetchTours();
                        }}
                      />
                    ) : (
                      <>
                        <Button
                          title="Approve"
                          size="sm"
                          variant="hero"
                          onPress={async () => {
                            const token = randomActionToken();
                            const r = await approveTour(t.id, token);
                            if (!r.success) {
                              toast({ title: 'Error', description: r.error, variant: 'destructive' });
                              return;
                            }
                            scheduleFinalize('tour', t.id, token);
                          }}
                        />
                        <Button
                          title="Decline"
                          size="sm"
                          variant="outline"
                          onPress={async () => {
                            const token = randomActionToken();
                            const r = await declineTour(t.id, token);
                            if (!r.success) {
                              toast({ title: 'Error', description: r.error, variant: 'destructive' });
                              return;
                            }
                            scheduleFinalize('tour', t.id, token);
                          }}
                        />
                        <Button
                          title="Suggest times"
                          size="sm"
                          variant="outline"
                          disabled={rescheduleBusy}
                          onPress={async () => {
                            const start = new Date(Date.now() + 48 * 3600 * 1000);
                            const end = new Date(start.getTime() + 3600 * 1000);
                            const r = await proposeAlternateTimes(t.id, [
                              { start_at: start.toISOString(), end_at: end.toISOString() },
                            ]);
                            if (!r.success) {
                              toast({ title: 'Error', description: r.error, variant: 'destructive' });
                              return;
                            }
                            toast({ title: 'Suggested times sent to buyer' });
                            void refetchTours();
                          }}
                        />
                      </>
                    )}
                  </View>
                </View>
              );
            })}
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  undoBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  card: { borderWidth: 1, borderRadius: 12, padding: 12, gap: 10 },
  h: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  row: { gap: 8, marginBottom: 10 },
  rowBtns: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
