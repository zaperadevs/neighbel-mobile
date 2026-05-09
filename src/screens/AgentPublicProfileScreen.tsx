import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';

import { EmailVerificationBanner } from '@/components/EmailVerificationBanner';
import { NavHeader } from '@/components/NavHeader';
import { UserAvatar } from '@/components/UserAvatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useAgentProfile } from '@/hooks/useAgentProfile';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useConnectionStatus } from '@/hooks/useConnectionStatus';
import { useCreateConnectionRequest } from '@/hooks/useCreateConnectionRequest';
import { useGetOrCreateThread } from '@/hooks/useGetOrCreateThread';
import { formatListingPrice } from '@/hooks/useListings';
import { useToast } from '@/hooks/use-toast';
import { getLicenseUiStatus } from '@/src/lib/license-utils';

export function AgentPublicProfileScreen() {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string; as?: string }>();
  const id = typeof params.id === 'string' ? params.id : Array.isArray(params.id) ? params.id[0] : undefined;
  const { user, profile, isEmailVerified, isAdmin } = useAuth();
  const { toast } = useToast();
  const isAdminView = params.as === 'admin' || isAdmin;
  const [showVerBanner, setShowVerBanner] = useState(false);

  const { agent, listings, isLoading, error } = useAgentProfile(id, { includeAllStatuses: isAdminView });
  const { status: connectionStatus, refetch: refetchConn, isLoading: connLoading } = useConnectionStatus(id);
  const { createConnectionRequest, isLoading: reqLoading } = useCreateConnectionRequest();
  const { getOrCreateThread, isLoading: threadLoading } = useGetOrCreateThread();

  const licenseUi = getLicenseUiStatus({ license_status: agent?.license_status || 'unverified' });
  const areasServed = agent?.service_areas?.split(',').map((s) => s.trim()).filter(Boolean) || [];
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
        toast({ title: 'Already pending', description: 'You already have a pending request with this agent.' });
      } else if (result.isExisting && result.status === 'active') {
        toast({ title: 'Already connected', description: "You're already connected." });
      } else {
        toast({ title: 'Request sent', description: 'You will be notified when the agent responds.' });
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
        <NavHeader userRole="buyer" />
        <ActivityIndicator style={{ marginTop: 32 }} />
      </View>
    );
  }

  if (error || !agent) {
    return (
      <View style={[styles.root, { paddingTop: insets.top, backgroundColor: palette.background }]}>
        <NavHeader userRole="buyer" />
        <View style={{ padding: 24 }}>
          <Text style={{ color: palette.text, fontSize: 20, fontWeight: '700' }}>Agent not found</Text>
          <Text style={{ color: palette.icon, marginTop: 8 }}>{error || 'This profile does not exist.'}</Text>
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
          <UserAvatar name={agent.full_name} avatarUrl={agent.avatar_url} size="xl" />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <Text style={[styles.name, { color: palette.text }]}>{agent.full_name}</Text>
              {connectionStatus === 'active' ? (
                <Badge variant="outline">Connected</Badge>
              ) : null}
            </View>
            <View style={{ marginTop: 8 }}>
              <Badge variant={licenseUi.isVerified ? 'default' : 'secondary'}>{licenseUi.label}</Badge>
            </View>
            {areasServed.length > 0 ? (
              <Text style={{ color: palette.icon, marginTop: 8 }}>{areasServed.join(', ')}</Text>
            ) : null}
            {agent.years_of_experience != null ? (
              <Text style={{ color: palette.icon, marginTop: 4 }}>{agent.years_of_experience} years experience</Text>
            ) : null}
            {agent.brokerage ? (
              <Text style={{ color: palette.icon, marginTop: 4 }}>{agent.brokerage}</Text>
            ) : null}
          </View>
        </View>

        {agent.bio ? (
          <View style={{ marginTop: 20 }}>
            <Text style={[styles.sectionTitle, { color: palette.text }]}>About</Text>
            <Text style={{ color: palette.icon, marginTop: 6, lineHeight: 22 }}>{agent.bio}</Text>
          </View>
        ) : null}

        {showVerBanner ? (
          <EmailVerificationBanner blockedAction="request a connection" onDismiss={() => setShowVerBanner(false)} />
        ) : null}

        {showWorkCard ? (
          <Card style={{ marginTop: 20 }}>
            <CardContent style={{ padding: 16, gap: 12 }}>
              <Text style={{ color: palette.text, fontWeight: '700', fontSize: 16 }}>Work with this agent</Text>
              {connectionStatus === 'blocked' ? (
                <Text style={{ color: palette.icon }}>You cannot request a connection with this agent.</Text>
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
                    Messaging unlocks after the agent accepts.
                  </Text>
                </>
              )}
              {connectionStatus === 'pending' ? (
                <Text style={{ color: palette.icon }}>Connection pending — waiting for the agent.</Text>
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
          <Text style={{ color: palette.icon, marginTop: 8 }}>No listings at this time.</Text>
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
                  <Text style={{ color: palette.icon, marginTop: 4, textTransform: 'capitalize' }}>{l.status}</Text>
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
