import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/src/integrations/supabase/client';

export type UnlinkSellerModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  listingId: string;
  sellerName: string | null;
  onUnlinked: () => void;
};

export function UnlinkSellerModal({ open, onOpenChange, listingId, sellerName, onUnlinked }: UnlinkSellerModalProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const handleUnlink = async () => {
    if (!confirmed || isLoading) return;

    setIsLoading(true);

    try {
      const response = await supabase.functions.invoke('unlink-seller', {
        body: { listingId },
      });

      if (response.error) {
        toast({
          title: 'Unable to unlink seller',
          description: 'Something went wrong. Please try again.',
          variant: 'destructive',
        });
        return;
      }

      const result = response.data as { ok?: boolean; code?: string; message?: string };

      if (result?.ok === false) {
        toast({
          title: result.code === 'not_eligible' ? "Can't unlink seller" : 'Unable to unlink seller',
          description: result.message || 'Something went wrong.',
          variant: 'destructive',
        });
        return;
      }

      toast({
        title: 'Seller unlinked',
        description: 'You can now invite a different seller.',
      });

      onUnlinked();
      onOpenChange(false);
      setConfirmed(false);
    } catch {
      toast({
        title: 'Unable to unlink seller',
        description: 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      setConfirmed(false);
    }
    onOpenChange(newOpen);
  };

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <View style={[styles.iconWrap, { backgroundColor: `${palette.destructive}18` }]}>
            <Ionicons name="person-remove-outline" size={28} color={palette.destructive} />
          </View>
          <AlertDialogTitle style={{ textAlign: 'center' }}>Unlink seller?</AlertDialogTitle>
          <AlertDialogDescription style={{ textAlign: 'center' }}>
            This removes {sellerName ? `${sellerName}'s` : "the seller's"} access to this listing. You may invite another seller after.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <View style={{ gap: 16, paddingTop: 8 }}>
          <View style={styles.checkRow}>
            <Checkbox checked={confirmed} onCheckedChange={(c) => setConfirmed(c === true)} />
            <Label style={{ marginBottom: 0, flex: 1 }}>I understand this removes seller access</Label>
          </View>

          <View style={{ flexDirection: 'row', gap: 12 }}>
            <Button
              variant="outline"
              style={{ flex: 1 }}
              title="Cancel"
              onPress={() => handleOpenChange(false)}
              disabled={isLoading}
            />
            <Button
              variant="destructive"
              style={{ flex: 1 }}
              title={isLoading ? 'Unlinking...' : 'Unlink seller'}
              onPress={handleUnlink}
              disabled={!confirmed || isLoading}
              loading={isLoading}
            />
          </View>
        </View>
      </AlertDialogContent>
    </AlertDialog>
  );
}

const styles = StyleSheet.create({
  iconWrap: {
    alignSelf: 'center',
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
