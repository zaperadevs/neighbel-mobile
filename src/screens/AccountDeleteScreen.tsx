import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';

import { NavHeader } from '@/components/NavHeader';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/src/integrations/supabase/client';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;

export function AccountDeleteScreen() {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { toast } = useToast();
  const { user, signOut, profile } = useAuth();
  const [confirmed, setConfirmed] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const navRole = profile?.role ?? null;
  const sellerType =
    profile?.seller_type === 'for_sale_by_owner' ? 'for_sale_by_owner' : profile?.seller_type === 'listing_agent'
      ? 'listing_agent'
      : null;

  const handleDelete = async () => {
    if (!confirmed || !user || !SUPABASE_URL) return;
    setIsDeleting(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData?.session?.access_token;
      if (!token) throw new Error('No valid session found');

      const response = await fetch(`${SUPABASE_URL}/functions/v1/delete-account`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      const result = (await response.json()) as { success?: boolean; error?: string };
      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to delete account');
      }

      await AsyncStorage.removeItem('lastRoute');
      await signOut();
      router.replace('/' as never);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Please try again or contact support.';
      console.error(e);
      toast({ title: 'Error deleting account', description: msg, variant: 'destructive' });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.background }}
      contentContainerStyle={[styles.body, { paddingTop: insets.top, paddingBottom: insets.bottom + 24 }]}>
      <NavHeader userRole={navRole} sellerType={sellerType} />
      <Text style={[styles.title, { color: palette.text }]}>Delete account</Text>
      <Text style={[styles.p, { color: palette.icon }]}>
        This permanently deletes your Neighbel account and associated personal data, except where we must retain information
        for legal or security reasons. This cannot be undone.
      </Text>
      <View style={styles.row}>
        <Checkbox checked={confirmed} onCheckedChange={(v) => setConfirmed(v === true)} />
        <Text style={{ color: palette.text, flex: 1 }}>I understand my account and data will be deleted.</Text>
      </View>
      <Button
        title={isDeleting ? 'Deleting...' : 'Delete my account'}
        variant="destructive"
        onPress={() => void handleDelete()}
        disabled={!confirmed || isDeleting}
      />
      <Button title="Cancel" variant="outline" onPress={() => router.back()} disabled={isDeleting} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  body: { padding: 16, gap: 16 },
  title: { fontSize: 24, fontWeight: '700' },
  p: { fontSize: 15, lineHeight: 22 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
});
