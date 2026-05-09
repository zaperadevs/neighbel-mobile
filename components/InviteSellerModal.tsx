import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/src/integrations/supabase/client';

export type InviteSellerModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  listingId: string;
  onSellerLinked?: (sellerId: string, sellerName: string) => void;
  onInviteSent?: () => void;
};

type InviteState = 'form' | 'success';

export function InviteSellerModal({
  open,
  onOpenChange,
  listingId,
  onSellerLinked,
  onInviteSent,
}: InviteSellerModalProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [inviteState, setInviteState] = useState<InviteState>('form');
  const [sentEmail, setSentEmail] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const resetState = () => {
    setEmail('');
    setInviteState('form');
    setSentEmail('');
    setErrorMessage('');
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      resetState();
    }
    onOpenChange(newOpen);
  };

  const handleSubmit = async () => {
    if (!email.trim() || isLoading) return;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setErrorMessage('Enter a valid email address.');
      return;
    }

    setIsLoading(true);
    setErrorMessage('');

    try {
      const { data: linkResult, error: linkError } = (await supabase.rpc('link_seller_to_listing' as never, {
        p_listing_id: listingId,
        p_seller_email: email.trim(),
      } as never)) as {
        data: { success: boolean; error?: string; seller_name?: string; seller_id?: string } | null;
        error: unknown;
      };

      if (linkError) {
        console.error('Error linking seller:', linkError);
      } else if (linkResult?.success) {
        toast({
          title: 'Seller connected',
          description: 'Your seller can now view showings and feedback for this listing.',
        });
        resetState();
        onOpenChange(false);
        if (linkResult.seller_id && linkResult.seller_name && onSellerLinked) {
          onSellerLinked(linkResult.seller_id, linkResult.seller_name);
        }
        setIsLoading(false);
        return;
      }

      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session?.access_token) {
        setErrorMessage('You must be logged in to send invites.');
        setIsLoading(false);
        return;
      }

      const response = await supabase.functions.invoke('send-seller-invite', {
        body: { listingId, sellerEmail: email.trim() },
      });

      if (response.error) {
        console.error('Error sending invite:', response.error);
        setErrorMessage('Failed to send invitation. Please try again.');
        setIsLoading(false);
        return;
      }

      const result = response.data as {
        mode?: string;
        error?: string;
      };

      if (result?.mode === 'existing_user') {
        setErrorMessage(
          "A user exists with this email but isn't a 'Seller (With Listing Agent)' account. Ask them to create a new seller account.",
        );
      } else if (result?.mode === 'already_invited') {
        setErrorMessage('An invitation is already pending for this email address.');
      } else if (result?.mode === 'invited') {
        setSentEmail(email.trim());
        setInviteState('success');
        onInviteSent?.();
      } else {
        setErrorMessage(result?.error || 'Something went wrong. Please try again.');
      }
    } catch (err) {
      console.error('Error in invite flow:', err);
      setErrorMessage('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        {inviteState === 'form' ? (
          <>
            <DialogHeader>
              <DialogTitle>Invite your seller to Neighbel</DialogTitle>
              <DialogDescription>
                {'Link your seller\u2019s account so they can see tour requests, approvals, and feedback in real time.'}
              </DialogDescription>
            </DialogHeader>
            <View style={{ gap: 12 }}>
              <View>
                <Label nativeID="seller-email">Seller Email</Label>
                <Input
                  nativeID="seller-email"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={email}
                  onChangeText={(t) => {
                    setEmail(t);
                    setErrorMessage('');
                  }}
                  placeholder="seller@email.com"
                  editable={!isLoading}
                />
                {errorMessage ? (
                  <View style={styles.errRow}>
                    <Ionicons name="alert-circle-outline" size={14} color={palette.destructive} />
                    <Text style={[styles.err, { color: palette.destructive }]}>{errorMessage}</Text>
                  </View>
                ) : (
                  <Text style={[styles.hint, { color: palette.icon }]}>Sellers only see information related to their listing.</Text>
                )}
              </View>
              <View style={{ gap: 8 }}>
                <Button onPress={handleSubmit} disabled={isLoading || !email.trim()} loading={isLoading} title="Send invite" />
                <Button variant="ghost" onPress={() => handleOpenChange(false)} disabled={isLoading} title="Do this later" />
              </View>
            </View>
          </>
        ) : (
          <>
            <DialogHeader>
              <View style={[styles.successIcon, { backgroundColor: `${palette.primary}18` }]}>
                <Ionicons name="checkmark-circle" size={28} color={palette.primary} />
              </View>
              <DialogTitle style={{ textAlign: 'center' }}>Invite sent</DialogTitle>
              <DialogDescription style={{ textAlign: 'center' }}>
                We emailed an invitation link to <Text style={{ fontWeight: '700' }}>{sentEmail}</Text>. Once they create their account,
                they will be automatically linked to this listing.
              </DialogDescription>
            </DialogHeader>
            <View style={{ gap: 12 }}>
              <Text style={[styles.hint, { textAlign: 'center', color: palette.icon }]}>Invites expire in 7 days.</Text>
              <Button
                onPress={() => {
                  resetState();
                  onOpenChange(false);
                }}
                title="Done"
              />
            </View>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

const styles = StyleSheet.create({
  errRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginTop: 6 },
  err: { fontSize: 12, flex: 1 },
  hint: { fontSize: 12, marginTop: 6 },
  successIcon: {
    alignSelf: 'center',
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
});
