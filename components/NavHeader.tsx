import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Link, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { UnreadBadge } from '@/components/UnreadBadge';
import { Button } from '@/components/ui/button';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useColorScheme } from '@/hooks/use-color-scheme';

export type NavHeaderProps = {
  userRole?: 'buyer' | 'agent' | 'seller' | null;
  sellerType?: 'listing_agent' | 'for_sale_by_owner' | null;
  isAdmin?: boolean;
  unreadCount?: number;
  sellerPendingCount?: number;
  feedbackNeededCount?: number;
  unreadFeedbackCount?: number;
  agentUnreadFeedbackCount?: number;
  fsboUnreadFeedbackCount?: number;
};

type NavLink = { href: string; label: string; icon: keyof typeof Ionicons.glyphMap; badgeCount?: number };

export function NavHeader({
  userRole,
  sellerType,
  isAdmin = false,
  unreadCount = 0,
  sellerPendingCount = 0,
  feedbackNeededCount = 0,
  unreadFeedbackCount = 0,
  agentUnreadFeedbackCount = 0,
  fsboUnreadFeedbackCount = 0,
}: NavHeaderProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const router = useRouter();
  const { signOut, user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const links: NavLink[] =
    userRole === 'agent'
      ? [
          { href: '/agent/dashboard', label: 'Dashboard', icon: 'speedometer-outline', badgeCount: agentUnreadFeedbackCount },
          { href: '/discover', label: 'Discover', icon: 'search-outline' },
          { href: '/agent/messages', label: 'Messages', icon: 'chatbubble-outline', badgeCount: unreadCount },
        ]
      : userRole === 'seller'
        ? sellerType === 'for_sale_by_owner'
          ? [
              { href: '/owner/dashboard', label: 'Dashboard', icon: 'home-outline', badgeCount: fsboUnreadFeedbackCount },
              { href: '/discover', label: 'Discover', icon: 'search-outline' },
            ]
          : [
              {
                href: '/seller/showings',
                label: 'Showings',
                icon: 'calendar-outline',
                badgeCount: sellerPendingCount + unreadFeedbackCount,
              },
              { href: '/seller/messages', label: 'Messages', icon: 'chatbubble-outline', badgeCount: unreadCount },
              { href: '/discover', label: 'Discover', icon: 'search-outline' },
            ]
        : userRole === 'buyer'
          ? [
              { href: '/discover', label: 'Discover', icon: 'search-outline' },
              { href: '/my-requests', label: 'My Requests', icon: 'list-outline', badgeCount: feedbackNeededCount },
              { href: '/messages', label: 'Messages', icon: 'chatbubble-outline', badgeCount: unreadCount },
            ]
          : isAdmin
            ? [
                { href: '/admin/dashboard', label: 'Admin', icon: 'shield-checkmark-outline' },
                { href: '/admin/account', label: 'Account', icon: 'person-outline' },
              ]
            : [];

  return (
    <View style={[styles.wrap, { borderBottomColor: palette.border, backgroundColor: palette.card }]}>
      <View style={styles.top}>
        <Link href="/" asChild>
          <Pressable>
            <Text style={{ fontWeight: '700', fontSize: 18, color: palette.text }}>Neighbel</Text>
          </Pressable>
        </Link>

        <View style={styles.right}>
          {user ? (
            <Button
              size="sm"
              variant="ghost"
              title="Sign Out"
              onPress={async () => {
                await signOut();
                router.replace('/' as never);
              }}
            />
          ) : !userRole && !isAdmin ? (
            <>
              <Link href="/listings" asChild>
                <Pressable>
                  <Button size="sm" variant="ghost" title="Browse Listings" />
                </Pressable>
              </Link>
              <Link href="/login" asChild>
                <Pressable>
                  <Button size="sm" variant="ghost" title="Log in" />
                </Pressable>
              </Link>
              <Link href="/signup" asChild>
                <Pressable>
                  <Button size="sm" variant="hero" title="Get Started" />
                </Pressable>
              </Link>
            </>
          ) : null}
          {(userRole || isAdmin) && links.length > 0 ? (
            <Button
              variant="ghost"
              size="icon"
              onPress={() => setMobileMenuOpen((v) => !v)}
              accessibilityLabel="Toggle menu">
              <Ionicons name={mobileMenuOpen ? 'close' : 'menu'} size={20} color={palette.text} />
            </Button>
          ) : null}
        </View>
      </View>

      {mobileMenuOpen && links.length > 0 ? (
        <View style={[styles.menu, { borderTopColor: palette.border }]}>
          {links.map((link) => (
            <Link key={link.href} href={link.href as never} asChild>
              <Pressable onPress={() => setMobileMenuOpen(false)} style={styles.menuItem}>
                <Ionicons name={link.icon} size={16} color={palette.text} />
                <Text style={{ color: palette.text, flex: 1 }}>{link.label}</Text>
                {link.badgeCount && link.badgeCount > 0 ? <UnreadBadge count={link.badgeCount} /> : null}
              </Pressable>
            </Link>
          ))}
          {user ? (
            <Button
              variant="outline"
              size="sm"
              title="Sign Out"
              onPress={async () => {
                setMobileMenuOpen(false);
                await signOut();
                router.replace('/' as never);
              }}
            />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { borderBottomWidth: 1 },
  top: { height: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12 },
  right: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  menu: { borderTopWidth: 1, padding: 8, gap: 4 },
  menuItem: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: 8, flexDirection: 'row', alignItems: 'center', gap: 8 },
});
