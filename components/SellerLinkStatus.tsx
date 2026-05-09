import { forwardRef } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View, type ViewProps } from 'react-native';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export type SellerLinkStatusProps = ViewProps & {
  isLinked: boolean;
  sellerName?: string | null;
  isPendingInvite?: boolean;
  pendingInviteEmail?: string;
  onInviteClick?: () => void;
  onUnlinkClick?: () => void;
  onCancelRequest?: () => void;
  onResendRequest?: () => void;
  variant?: 'badge' | 'inline';
};

export const SellerLinkStatus = forwardRef<View, SellerLinkStatusProps>(function SellerLinkStatus(
  {
    isLinked,
    sellerName,
    isPendingInvite,
    pendingInviteEmail,
    onInviteClick,
    onUnlinkClick,
    onCancelRequest,
    onResendRequest,
    variant = 'badge',
    style,
    ...rest
  },
  ref,
) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  if (isLinked && sellerName) {
    return (
      <View ref={ref} style={[styles.block, style]} {...rest}>
        <View style={styles.row}>
          <Text style={[styles.muted, { color: palette.icon }]}>Owner:</Text>
          <Text style={[styles.name, { color: palette.text }]}>{sellerName}</Text>
        </View>
        {onUnlinkClick ? (
          <Pressable onPress={onUnlinkClick}>
            <Text style={[styles.linkMuted, { color: palette.icon }]}>Unlink seller</Text>
          </Pressable>
        ) : null}
      </View>
    );
  }

  if (isPendingInvite) {
    return (
      <View ref={ref} style={[styles.block, style]} {...rest}>
        <View style={styles.row}>
          <Badge variant="pending">
            <Ionicons name="send-outline" size={12} color={palette.text} />
            Link requested
          </Badge>
        </View>
        <Text style={[styles.hint, { color: palette.icon }]}>
          Waiting for seller to approve the link request.
          {pendingInviteEmail ? `\nRequest sent to: ${pendingInviteEmail}` : ''}
        </Text>
        <View style={styles.row}>
          {onResendRequest ? (
            <Pressable onPress={onResendRequest} style={styles.inlineBtn}>
              <Ionicons name="refresh-outline" size={14} color={palette.primary} />
              <Text style={{ fontSize: 12, color: palette.primary, fontWeight: '600' }}>Resend email</Text>
            </Pressable>
          ) : null}
          {onCancelRequest ? (
            <Pressable onPress={onCancelRequest}>
              <Text style={{ fontSize: 12, color: palette.icon }}>Cancel request</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    );
  }

  if (variant === 'badge') {
    return (
      <View ref={ref} style={[styles.block, style]} {...rest}>
        <Badge variant="outline">
          <Ionicons name="person-remove-outline" size={12} color={palette.icon} />
          Seller not linked
        </Badge>
        {onInviteClick ? (
          <Pressable onPress={onInviteClick}>
            <Text style={{ fontSize: 12, color: palette.primary, fontWeight: '600', marginTop: 6 }}>Request seller link</Text>
          </Pressable>
        ) : null}
      </View>
    );
  }

  return (
    <View ref={ref} style={style} {...rest}>
      <Button variant="outline" size="sm" onPress={onInviteClick} title="Request Seller Link" />
    </View>
  );
});

SellerLinkStatus.displayName = 'SellerLinkStatus';

export type SellerNudgeCalloutProps = {
  type: 'tour_request' | 'tour_approved' | 'feedback';
  onInviteClick: () => void;
};

export function SellerNudgeCallout({ type, onInviteClick }: SellerNudgeCalloutProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  const content = {
    tour_request: {
      title: 'Keep your seller in the loop',
      description:
        'A tour has been requested. Invite your seller to Neighbel so they can see this activity and future updates.',
    },
    tour_approved: {
      title: 'Tour approved',
      description: "Your seller isn't linked yet. Invite them so they can see approved tours and feedback.",
    },
    feedback: {
      title: 'Share feedback with your seller',
      description: 'Feedback is available for this tour. Invite your seller to Neighbel so they can review it directly.',
    },
  }[type];

  return (
    <View style={[styles.nudge, { borderColor: `${palette.primary}33`, backgroundColor: `${palette.primary}0D` }]}>
      <View style={{ flex: 1, gap: 6 }}>
        <Text style={[styles.nudgeTitle, { color: palette.text }]}>{content.title}</Text>
        <Text style={[styles.nudgeDesc, { color: palette.icon }]}>{content.description}</Text>
      </View>
      <Button size="sm" onPress={onInviteClick} title="Invite Seller" />
    </View>
  );
}

const styles = StyleSheet.create({
  block: { gap: 8, alignSelf: 'flex-start' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  muted: { fontSize: 12 },
  name: { fontSize: 14, fontWeight: '600' },
  linkMuted: { fontSize: 12, textDecorationLine: 'underline', marginTop: 2 },
  hint: { fontSize: 12, lineHeight: 18 },
  inlineBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  nudge: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
  },
  nudgeTitle: { fontSize: 15, fontWeight: '600' },
  nudgeDesc: { fontSize: 14, lineHeight: 20 },
});
