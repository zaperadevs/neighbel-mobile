import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';

import { NavHeader } from '@/components/NavHeader';
import { Button } from '@/components/ui/button';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useToast } from '@/hooks/use-toast';
import { isSafeRedirect } from '@/src/lib/auth-redirect';
import { supabase } from '@/src/integrations/supabase/client';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

interface LinkRequestData {
  ok?: boolean;
  request?: {
    id: string;
    status: string;
    sellerEmail: string;
    requestedAt: string;
    expiresAt: string;
  };
  listing?: { address: string; price: number } | null;
  agent?: { name: string; brokerage: string | null } | null;
  message?: string;
}

function formatPrice(price: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(price);
}

export default function SellerLinkRequestScreen() {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { toast } = useToast();
  const { user, profile, isLoading: authLoading, signOut } = useAuth();
  const params = useLocalSearchParams<{ token?: string }>();
  const token = typeof params.token === 'string' ? params.token : undefined;

  const [requestData, setRequestData] = useState<LinkRequestData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionComplete, setActionComplete] = useState<'approved' | 'declined' | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function fetchRequest() {
      if (!token) {
        setError('No token provided.');
        setIsLoading(false);
        return;
      }
      if (!SUPABASE_URL || !SUPABASE_KEY) {
        setError('App configuration error.');
        setIsLoading(false);
        return;
      }
      try {
        const res = await fetch(
          `${SUPABASE_URL}/functions/v1/get-link-request?token=${encodeURIComponent(token)}`,
          {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              apikey: SUPABASE_KEY,
            },
          },
        );
        const data = (await res.json()) as LinkRequestData;
        if (cancelled) return;
        if (!data.ok || !data.request) {
          setError(data.message || 'This link request is invalid or expired.');
          setIsLoading(false);
          return;
        }
        setRequestData(data);
      } catch {
        if (!cancelled) setError('Failed to load request details.');
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    void fetchRequest();
    return () => {
      cancelled = true;
    };
  }, [token]);

  useEffect(() => {
    if (authLoading || isLoading) return;
    if (error || !requestData?.request || !token) return;
    if (user) return;
    const returnUrl = `/seller/link-request?token=${encodeURIComponent(token)}`;
    const redirect = `/login?redirect=${encodeURIComponent(returnUrl)}`;
    if (isSafeRedirect(returnUrl)) router.replace(redirect as never);
  }, [authLoading, isLoading, user, requestData, error, token, router]);

  useEffect(() => {
    const r = requestData?.request;
    if (!r || r.status !== 'approved' || !user) return;
    router.replace('/seller/listings' as never);
  }, [requestData, user, router]);

  const handleResponse = async (action: 'approve' | 'decline') => {
    if (!token || !user) return;
    setIsSubmitting(true);
    try {
      const { data, error: invokeError } = await supabase.functions.invoke('respond-to-link-request', {
        body: { token, action },
      });
      const body = data as { ok?: boolean; message?: string; listingId?: string } | null;
      if (invokeError || !body?.ok) {
        toast({
          title: 'Error',
          description: body?.message || 'Failed to process your response.',
          variant: 'destructive',
        });
        return;
      }
      setActionComplete(action === 'approve' ? 'approved' : 'declined');
      if (action === 'approve' && body.listingId) {
        toast({ title: 'Listing connected' });
        setTimeout(() => router.replace(`/seller/listings/${body.listingId}` as never), 1500);
      } else {
        toast({ title: 'Request declined' });
      }
    } catch {
      toast({ title: 'Error', description: 'Something went wrong.', variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <View style={[styles.root, { paddingTop: insets.top, backgroundColor: palette.background }]}>
        <NavHeader />
        <ActivityIndicator style={{ marginTop: 32 }} />
      </View>
    );
  }

  if (error || !requestData?.request) {
    return (
      <View style={[styles.root, { paddingTop: insets.top, backgroundColor: palette.background }]}>
        <NavHeader userRole={profile?.role ?? null} sellerType={profile?.seller_type ?? null} />
        <ScrollView contentContainerStyle={styles.body}>
          <Text style={[styles.title, { color: palette.text }]}>Request unavailable</Text>
          <Text style={{ color: palette.icon, marginTop: 8 }}>
            {error || 'This link request is no longer active.'}
          </Text>
          <Link href="/" asChild>
            <Text style={{ color: palette.primary, marginTop: 20, fontWeight: '600' }}>Go home</Text>
          </Link>
        </ScrollView>
      </View>
    );
  }

  if (authLoading) {
    return (
      <View style={[styles.root, { paddingTop: insets.top, backgroundColor: palette.background }]}>
        <NavHeader />
        <ActivityIndicator style={{ marginTop: 32 }} />
      </View>
    );
  }

  if (!user) {
    return (
      <View style={[styles.root, { paddingTop: insets.top, backgroundColor: palette.background }]}>
        <NavHeader />
        <Text style={{ color: palette.icon, textAlign: 'center', marginTop: 24 }}>Redirecting to login…</Text>
      </View>
    );
  }

  const req = requestData.request;
  const userEmail = user.email?.toLowerCase();
  const requestEmail = req.sellerEmail?.toLowerCase();
  const emailMismatch = userEmail && requestEmail && userEmail !== requestEmail;

  if (profile && profile.role !== 'seller') {
    return (
      <View style={[styles.root, { paddingTop: insets.top, backgroundColor: palette.background }]}>
        <NavHeader userRole={profile.role} />
        <ScrollView contentContainerStyle={styles.body}>
          <Text style={[styles.title, { color: palette.text }]}>Wrong account type</Text>
          <Text style={{ color: palette.icon, marginTop: 8 }}>
            Only seller accounts can respond to link requests.
          </Text>
          <Button title="Log in with a different account" variant="outline" onPress={() => void signOut()} />
        </ScrollView>
      </View>
    );
  }

  if (emailMismatch) {
    return (
      <View style={[styles.root, { paddingTop: insets.top, backgroundColor: palette.background }]}>
        <NavHeader userRole="seller" sellerType={profile?.seller_type ?? 'listing_agent'} />
        <ScrollView contentContainerStyle={styles.body}>
          <Text style={[styles.title, { color: palette.text }]}>Wrong account</Text>
          <Text style={{ color: palette.icon, marginTop: 8 }}>
            This link was sent to {req.sellerEmail}. You are signed in as {user.email}.
          </Text>
          <Button title="Sign out" variant="outline" onPress={() => void signOut()} />
        </ScrollView>
      </View>
    );
  }

  if (req.status === 'approved' && user) {
    return (
      <View style={[styles.root, { paddingTop: insets.top, backgroundColor: palette.background }]}>
        <ActivityIndicator style={{ marginTop: 32 }} />
      </View>
    );
  }

  if (req.status === 'approved') {
    return (
      <View style={[styles.root, { paddingTop: insets.top, backgroundColor: palette.background }]}>
        <NavHeader />
        <Text style={[styles.title, { color: palette.text, padding: 16 }]}>Already approved</Text>
        <Link href="/login" asChild>
          <Text style={{ color: palette.primary, paddingHorizontal: 16 }}>Log in</Text>
        </Link>
      </View>
    );
  }

  if (req.status === 'declined') {
    return (
      <View style={[styles.root, { paddingTop: insets.top, backgroundColor: palette.background }]}>
        <NavHeader userRole="seller" sellerType={profile?.seller_type ?? 'listing_agent'} />
        <Text style={[styles.title, { color: palette.text, padding: 16 }]}>Request declined</Text>
        <Link href="/seller/listings" asChild>
          <Text style={{ color: palette.primary, paddingHorizontal: 16 }}>My listings</Text>
        </Link>
      </View>
    );
  }

  if (req.status === 'canceled' || req.status === 'expired') {
    return (
      <View style={[styles.root, { paddingTop: insets.top, backgroundColor: palette.background }]}>
        <NavHeader userRole="seller" sellerType={profile?.seller_type ?? 'listing_agent'} />
        <Text style={{ color: palette.icon, padding: 16 }}>
          This request was {req.status === 'canceled' ? 'canceled' : 'expired'}.
        </Text>
      </View>
    );
  }

  if (actionComplete) {
    return (
      <View style={[styles.root, { paddingTop: insets.top, backgroundColor: palette.background }]}>
        <NavHeader userRole="seller" sellerType={profile?.seller_type ?? 'listing_agent'} />
        <Text style={[styles.title, { color: palette.text, padding: 16 }]}>
          {actionComplete === 'approved' ? 'Approved' : 'Declined'}
        </Text>
      </View>
    );
  }

  const listing = requestData.listing;
  const agent = requestData.agent;

  return (
    <View style={[styles.root, { paddingTop: insets.top, backgroundColor: palette.background }]}>
      <NavHeader userRole="seller" sellerType={profile?.seller_type ?? 'listing_agent'} />
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={[styles.title, { color: palette.text }]}>Listing link request</Text>
        <Text style={{ color: palette.icon, marginTop: 8 }}>
          {agent?.name ?? 'An agent'} wants to connect a listing to your account.
        </Text>
        {listing ? (
          <View style={[styles.card, { borderColor: palette.border, backgroundColor: palette.card }]}>
            <Text style={{ color: palette.text, fontWeight: '600' }}>{listing.address}</Text>
            <Text style={{ color: palette.icon, marginTop: 6 }}>{formatPrice(listing.price)}</Text>
          </View>
        ) : null}
        <View style={{ flexDirection: 'row', gap: 12, marginTop: 24 }}>
          <Button
            title="Approve"
            variant="hero"
            disabled={isSubmitting}
            onPress={() => void handleResponse('approve')}
          />
          <Button
            title="Decline"
            variant="outline"
            disabled={isSubmitting}
            onPress={() => void handleResponse('decline')}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 22, fontWeight: '700' },
  card: { marginTop: 16, padding: 14, borderRadius: 12, borderWidth: 1 },
});
