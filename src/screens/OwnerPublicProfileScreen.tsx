import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';

import { EmailVerificationBanner } from '@/components/EmailVerificationBanner';
import { NavHeader } from '@/components/NavHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useConnectionStatus } from '@/hooks/useConnectionStatus';
import { useCreateConnectionRequest } from '@/hooks/useCreateConnectionRequest';
import { useGetOrCreateThread } from '@/hooks/useGetOrCreateThread';
import { useOwnerProfile } from '@/hooks/useOwnerProfile';
import { useToast } from '@/hooks/use-toast';
import { formatListingPrice } from '@/hooks/useListings';
import { UserAvatar } from '@/components/UserAvatar';

export function OwnerPublicProfileScreen() {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string; as?: string }>();
  const id = typeof params.id === 'string' ? params.id : Array.isArray(params.id) ? params.id[0] : undefined;
  const { profile, user, isEmailVerified, isAdmin } = useAuth();
  const { toast } = useToast();
  const isAdminView = params.as === 'admin' || isAdmin;
  const [showVerBanner, setShowVerBanner] = useState(false);

  const { owner, listings, isLoading, notFound } = useOwnerProfile(id, { includeAllStatuses: isAdminView });
  const { status: connectionStatus, refetch: refetchConn, isLoading: connLoading } = useConnectionStatus(id);
  const { createConnectionRequest, isLoading: reqLoading } = useCreateConnectionRequest();
  const { getOrCreateThread, isLoading: threadLoading } = useGetOrCreateThread();

  const areasServed = owner?.service_areas?.split(',').map((s) => s.trim()).filter(Boolean) || [];
  const showWorkCard = profile?.role === 'buyer' && !isAdminView;

  const onRequestConnection = async () => {
    if (!id) return;
    if (!isEmailVerified) {
      setShowVerBanner(true);
      toast({ title: 'Verify your email', description: 'Required before requesting a connection.', variant: 'destructive' });
      return;
    }
    try {
      setShowVerBanner(false);
      const result = await createConnectionRequest({ agentUserId: id });
      if (result.isExisting && result.status === 'pending') {
        toast({ title: 'Already pending', description: 'You already have a pending request.' });
      } else if (result.isExisting && result.status === 'active') {
        toast({ title: 'Already connected', description: "You're already connected." });
      } else {
        toast({ title: 'Request sent', description: 'You will be notified when the owner responds.' });
      }
      await refetchConn();
    } catch (e) {
      const code = (e as Error & { code?: string }).code;
      if (code === 'EMAIL_NOT_VERIFIED') {
        setShowVerBanner(true);
        toast({ title: 'Verify your email', variant: 'destructive' });
      } else {
        toast({ title: 'Error', description: 'Could not send connection request.', variant: 'destructive' });
      }
    }
  };

  const onMessage = async () => {
    if (!user?.id || !id) return;
    try {
      await getOrCreateThread({ otherUserId: id, navigateAfter: true, navigatePath: '/messages' });
    } catch {
      toast({ title: 'Error', description: 'Could not open messages.', variant: 'destructive' });
    }
  };

  if (isLoading) {
    return (
      <View style={[styles.root, { paddingTop: insets.top, backgroundColor: palette.background }]}>
        <NavHeader userRole={profile?.role ?? 'buyer'} />
        <ActivityIndicator style={{ marginTop: 32 }} />
      </View>
    );
  }

  if (notFound || !owner) {
    return (
      <View style={[styles.root, { paddingTop: insets.top, backgroundColor: palette.background }]}>
        <NavHeader userRole={profile?.role ?? 'buyer'} />
        <View style={{ padding: 24 }}>
          <Text style={{ color: palette.text, fontSize: 20, fontWeight: '700' }}>Owner not found</Text>
          <Text style={{ color: palette.icon, marginTop: 8 }}>This seller profile does not exist.</Text>
          <Link href="/discover" asChild>
            <Text style={{ color: palette.primary, marginTop: 20, fontWeight: '600' }}>Back to Discover</Text>
          </Link>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top, backgroundColor: palette.background }]}>
      <NavHeader userRole={profile?.role ?? 'buyer'} sellerType={profile?.seller_type ?? null} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Link href={isAdminView ? '/admin/users' : '/discover'} asChild>
          <Text style={{ color: palette.primary, marginBottom: 16, fontWeight: '600' }}>
            {isAdminView ? '← Admin users' : '← Discover'}
          </Text>
        </Link>

        <View style={styles.headerRow}>
          <UserAvatar name={owner.full_name} avatarUrl={owner.avatar_url} size="xl" />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <Text style={[styles.name, { color: palette.text }]}>{owner.full_name || 'Owner'}</Text>
              <Badge variant="secondary">FSBO</Badge>
              {connectionStatus === 'active' ? <Badge variant="outline">Connected</Badge> : null}
            </View>
            {areasServed.length > 0 ? (
              <Text style={{ color: palette.icon, marginTop: 8 }}>{areasServed.join(', ')}</Text>
            ) : null}
          </View>
        </View>

        {owner.bio ? (
          <View style={{ marginTop: 20 }}>
            <Text style={[styles.sectionTitle, { color: palette.text }]}>About</Text>
            <Text style={{ color: palette.icon, marginTop: 6, lineHeight: 22 }}>{owner.bio}</Text>
          </View>
        ) : null}

        {showVerBanner ? (
          <EmailVerificationBanner blockedAction="request a connection" onDismiss={() => setShowVerBanner(false)} />
        ) : null}

        {showWorkCard ? (
          <Card style={{ marginTop: 20 }}>
            <CardContent style={{ padding: 16, gap: 12 }}>
              <Text style={{ color: palette.text, fontWeight: '700', fontSize: 16 }}>Work with this owner</Text>
              {connectionStatus === 'blocked' ? (
                <Text style={{ color: palette.icon }}>You cannot request a connection.</Text>
              ) : null}
              {(connectionStatus === 'none' || connectionStatus === 'declined') && (
                <>
                  <Button
                    title={reqLoading || connLoading ? 'Please wait…' : 'Request connection'}
                    variant="hero"
                    onPress={() => void onRequestConnection()}
                    disabled={reqLoading || connLoading}
                  />
                  <Text style={{ color: palette.icon, fontSize: 12, textAlign: 'center' }}>
                    Messaging unlocks after they accept.
                  </Text>
                </>
              )}
              {connectionStatus === 'pending' ? (
                <Text style={{ color: palette.icon }}>Connection pending.</Text>
              ) : null}
              {connectionStatus === 'active' ? (
                <Button
                  title={threadLoading ? 'Opening…' : 'Send message'}
                  variant="hero"
                  onPress={() => void onMessage()}
                  disabled={threadLoading}
                />
              ) : null}
            </CardContent>
          </Card>
        ) : null}

        <Text style={[styles.sectionTitle, { color: palette.text, marginTop: 24 }]}>Listings</Text>
        {listings.length === 0 ? (
          <Text style={{ color: palette.icon, marginTop: 8 }}>No active listings.</Text>
        ) : (
          <View style={{ gap: 12, marginTop: 12 }}>
            {listings.map((l) => (
              <Pressable
                key={l.id}
                onPress={() => router.push(`/listing/${l.id}` as never)}
                style={[styles.listingCard, { borderColor: palette.border, backgroundColor: palette.card }]}>
                {l.photos[0] ? (
                  <Image source={{ uri: l.photos[0] }} style={styles.thumb} contentFit="cover" />
                ) : (
                  <View style={[styles.thumb, { backgroundColor: palette.border }]} />
                )}
                <View style={{ flex: 1, padding: 12 }}>
                  <Text style={{ color: palette.text, fontWeight: '600' }} numberOfLines={1}>
                    {l.address_line1}
                  </Text>
                  <Text style={{ color: palette.icon, marginTop: 4 }}>
                    {l.city}, {l.state} · {formatListingPrice(l.price)}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 40 },
  headerRow: { flexDirection: 'row', alignItems: 'flex-start' },
  name: { fontSize: 22, fontWeight: '700' },
  sectionTitle: { fontSize: 18, fontWeight: '600' },
  listingCard: { flexDirection: 'row', borderRadius: 12, borderWidth: 1, overflow: 'hidden' },
  thumb: { width: 96, height: 96 },
});
