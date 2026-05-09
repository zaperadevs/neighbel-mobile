import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/src/integrations/supabase/client';

import type { LicenseStatus } from '@/components/LicenseStatusBadge';

export type AdminLicenseControlsProps = {
  agentUserId: string;
  currentStatus: LicenseStatus;
  onStatusChange: () => void;
};

export function AdminLicenseControls({
  agentUserId,
  currentStatus,
  onStatusChange,
}: AdminLicenseControlsProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState<string | null>(null);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  const callAdminUpdateLicense = async (
    newStatus: 'approved' | 'rejected' | 'pending',
    rejectionReason?: string,
  ) => {
    const response = await supabase.functions.invoke('admin-update-license-status', {
      body: { agentUserId, newStatus, rejectionReason },
    });

    if (response.error) {
      throw new Error(response.error.message || 'Failed to update license');
    }

    const data = response.data as { error?: string } | undefined;
    if (data?.error) {
      throw new Error(data.error);
    }

    return data;
  };

  const handleMarkVerified = async () => {
    setIsLoading('verify');
    try {
      await callAdminUpdateLicense('approved');
      toast({
        title: 'License verified',
        description: 'Agent can now create listings.',
      });
      onStatusChange();
    } catch (err: unknown) {
      console.error('Error verifying license:', err);
      toast({
        title: 'Error',
        description: err instanceof Error ? err.message : 'Failed to verify license.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(null);
    }
  };

  const handleMarkUnverified = async () => {
    setIsLoading('unverify');
    try {
      await callAdminUpdateLicense('pending');
      toast({
        title: 'License set to pending',
        description: 'Agent can no longer create listings.',
      });
      onStatusChange();
    } catch (err: unknown) {
      console.error('Error setting license to pending:', err);
      toast({
        title: 'Error',
        description: err instanceof Error ? err.message : 'Failed to update license.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(null);
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim() || rejectReason.trim().length < 3) {
      toast({
        title: 'Reason required',
        description: 'Please enter a rejection reason (at least 3 characters).',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading('reject');
    try {
      await callAdminUpdateLicense('rejected', rejectReason.trim());
      toast({
        title: 'License rejected',
        description: 'Agent has been notified.',
      });
      setRejectModalOpen(false);
      setRejectReason('');
      onStatusChange();
    } catch (err: unknown) {
      console.error('Error rejecting license:', err);
      toast({
        title: 'Error',
        description: err instanceof Error ? err.message : 'Failed to reject license.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(null);
    }
  };

  return (
    <>
      <View style={[styles.adminBox, { borderColor: `${palette.warning}50`, backgroundColor: `${palette.warning}0D` }]}>
        <Text style={[styles.adminTitle, { color: palette.warning }]}>Admin Controls</Text>
        <Text style={[styles.muted, { color: palette.icon }]}>
          Current status: <Text style={{ fontWeight: '600', color: palette.text }}>{currentStatus}</Text>
        </Text>
        <View style={styles.btnRow}>
          <Button
            size="sm"
            variant="outline"
            onPress={handleMarkVerified}
            disabled={isLoading !== null || currentStatus === 'verified'}
          >
            {isLoading === 'verify' ? (
              <ActivityIndicator size="small" />
            ) : (
              <Ionicons name="shield-checkmark-outline" size={16} color={palette.success} />
            )}
            <Text style={{ color: palette.success, fontWeight: '600', fontSize: 13 }}>Mark Verified</Text>
          </Button>
          <Button
            size="sm"
            variant="outline"
            onPress={handleMarkUnverified}
            disabled={isLoading !== null || currentStatus === 'unverified' || currentStatus === 'pending'}
          >
            {isLoading === 'unverify' ? (
              <ActivityIndicator size="small" />
            ) : (
              <Ionicons name="shield-outline" size={16} color={palette.text} />
            )}
            <Text style={{ fontWeight: '600', fontSize: 13 }}>Set Pending</Text>
          </Button>
          <Button
            size="sm"
            variant="outline"
            onPress={() => setRejectModalOpen(true)}
            disabled={isLoading !== null || currentStatus === 'rejected'}
          >
            <Ionicons name="ban-outline" size={16} color={palette.destructive} />
            <Text style={{ color: palette.destructive, fontWeight: '600', fontSize: 13 }}>Reject…</Text>
          </Button>
        </View>
      </View>

      <Dialog open={rejectModalOpen} onOpenChange={setRejectModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject License</DialogTitle>
          </DialogHeader>
          <View style={{ gap: 8 }}>
            <Label nativeID="reject-reason">Reason (required, min 3 chars)</Label>
            <Textarea
              nativeID="reject-reason"
              placeholder="Enter rejection reason..."
              value={rejectReason}
              onChangeText={setRejectReason}
            />
          </View>
          <DialogFooter style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            <Button variant="outline" title="Cancel" onPress={() => setRejectModalOpen(false)} />
            <Button
              variant="destructive"
              onPress={handleReject}
              disabled={isLoading === 'reject' || rejectReason.trim().length < 3}
              loading={isLoading === 'reject'}
              title="Reject License"
            />
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

const styles = StyleSheet.create({
  adminBox: {
    marginTop: 12,
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  adminTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  muted: { fontSize: 14 },
  btnRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
