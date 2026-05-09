import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { supabase } from '@/src/integrations/supabase/client';

export type RequestSellerLinkModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  listingId: string;
  onRequestSent?: () => void;
};

type ModalState = 'form' | 'success';

export function RequestSellerLinkModal({ open, onOpenChange, listingId, onRequestSent }: RequestSellerLinkModalProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [modalState, setModalState] = useState<ModalState>('form');
  const [sentEmail, setSentEmail] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const resetState = () => {
    setEmail('');
    setModalState('form');
    setSentEmail('');
    setErrorMessage('');
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) resetState();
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
      const { data, error } = await supabase.functions.invoke('send-seller-link-request', {
        body: { listingId, sellerEmail: email.trim() },
      });
      if (error) {
        setErrorMessage('Failed to send request. Please try again.');
        setIsLoading(false);
        return;
      }
      const body = data as { ok?: boolean; message?: string } | null;
      if (!body?.ok) {
        setErrorMessage(body?.message || 'Failed to send request. Please try again.');
        setIsLoading(false);
        return;
      }
      setSentEmail(email.trim());
      setModalState('success');
      onRequestSent?.();
    } catch {
      setErrorMessage('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        {modalState === 'form' ? (
          <>
            <DialogHeader>
              <DialogTitle>Request seller verification</DialogTitle>
              <DialogDescription>
                Send a verification email to your seller. They must approve the link before they can access this listing.
              </DialogDescription>
            </DialogHeader>
            <View style={{ gap: 12 }}>
              <View>
                <Label>Seller Email</Label>
                <Input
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
                  <Text style={[styles.hint, { color: palette.icon }]}>
                    The seller will receive an email to approve or decline this link.
                  </Text>
                )}
              </View>
              <Button onPress={handleSubmit} disabled={isLoading || !email.trim()} loading={isLoading} title="Send verification request" />
              <Button variant="ghost" onPress={() => handleOpenChange(false)} disabled={isLoading} title="Do this later" />
            </View>
          </>
        ) : (
          <>
            <DialogHeader>
              <View style={[styles.successIcon, { backgroundColor: `${palette.primary}18` }]}>
                <Ionicons name="checkmark-circle" size={28} color={palette.primary} />
              </View>
              <DialogTitle style={{ textAlign: 'center' }}>Verification request sent</DialogTitle>
              <DialogDescription style={{ textAlign: 'center' }}>
                We sent a verification email to <Text style={{ fontWeight: '700' }}>{sentEmail}</Text>. Once they approve, they will
                be linked to this listing.
              </DialogDescription>
            </DialogHeader>
            <View style={{ gap: 12 }}>
              <Text style={[styles.hint, { textAlign: 'center', color: palette.icon }]}>Requests expire in 7 days.</Text>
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
