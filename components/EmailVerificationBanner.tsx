import { useState, useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useToast } from '@/hooks/use-toast';
import { resendVerificationEmail } from '@/src/lib/email-verification';
import { supabase } from '@/src/integrations/supabase/client';
import * as Linking from 'expo-linking';

export type EmailVerificationBannerProps = {
  blockedAction?: string;
  onDismiss?: () => void;
  variant?: 'inline' | 'modal';
};

export function EmailVerificationBanner({
  blockedAction = 'perform this action',
  onDismiss,
  variant: _variant = 'inline',
}: EmailVerificationBannerProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const { toast } = useToast();
  const [isSending, setIsSending] = useState(false);
  const [sentSuccessfully, setSentSuccessfully] = useState(false);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = setTimeout(() => setCooldownSeconds((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldownSeconds]);

  const handleResend = async () => {
    if (cooldownSeconds > 0) return;
    setIsSending(true);
    const redirect = Linking.createURL('/');
    const result = await resendVerificationEmail(supabase, { emailRedirectTo: redirect });
    setIsSending(false);

    if (result.success) {
      setSentSuccessfully(true);
      setCooldownSeconds(30);
      toast({
        title: 'Verification email sent',
        description: 'Check your inbox and click the link to verify your email.',
      });
    } else {
      toast({
        title: "Couldn't send verification email",
        description: result.error || 'Please try again later.',
        variant: 'destructive',
      });
    }
  };

  if (sentSuccessfully) {
    return (
      <Alert style={[styles.okAlert, { borderColor: `${palette.success}55`, backgroundColor: `${palette.success}12` }]}>
        <View style={styles.alertHead}>
          <Ionicons name="checkmark-circle" size={20} color={palette.success} />
          <AlertTitle style={{ color: palette.success }}>Verification email sent!</AlertTitle>
        </View>
        <AlertDescription>
          Check your inbox and click the verification link. This page will update once verified.
        </AlertDescription>
        {onDismiss ? (
          <Pressable accessibilityLabel="Dismiss" onPress={onDismiss} style={styles.dismiss}>
            <Ionicons name="close" size={22} color={palette.icon} />
          </Pressable>
        ) : null}
      </Alert>
    );
  }

  return (
    <Alert style={[styles.warnAlert, { borderColor: `${palette.warning}55`, backgroundColor: `${palette.warning}14` }]}>
      <View style={styles.alertHead}>
        <Ionicons name="warning-outline" size={20} color={palette.warning} />
        <AlertTitle>Verify your email to continue</AlertTitle>
      </View>
      <AlertDescription style={styles.descBlock}>
        You need to verify your email before you can {blockedAction}.
      </AlertDescription>
      <Button
        variant="outline"
        size="sm"
        loading={isSending}
        disabled={isSending || cooldownSeconds > 0}
        onPress={handleResend}
        title={
          isSending
            ? 'Sending...'
            : cooldownSeconds > 0
              ? `Resend in ${cooldownSeconds}s`
              : 'Resend verification email'
        }
      />
      {onDismiss ? (
        <Pressable accessibilityLabel="Dismiss" onPress={onDismiss} style={styles.dismiss}>
          <Ionicons name="close" size={22} color={palette.icon} />
        </Pressable>
      ) : null}
    </Alert>
  );
}

const styles = StyleSheet.create({
  okAlert: { position: 'relative' },
  warnAlert: { position: 'relative', gap: 10 },
  alertHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  descBlock: { marginBottom: 4 },
  dismiss: { position: 'absolute', right: 10, top: 10, padding: 4 },
});
