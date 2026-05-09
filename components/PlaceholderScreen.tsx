import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NavHeader } from '@/components/NavHeader';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { UserRole } from '@/src/lib/types';

type PlaceholderScreenProps = {
  title: string;
  subtitle?: string;
  navRole?: UserRole | null;
  sellerType?: 'listing_agent' | 'for_sale_by_owner' | null;
  /** When true, show admin nav links (still uses session isAdmin if omitted). */
  isAdmin?: boolean;
};

export function PlaceholderScreen({ title, subtitle, navRole, sellerType, isAdmin: isAdminProp }: PlaceholderScreenProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const insets = useSafeAreaInsets();
  const { isAdmin: isAdminFromAuth } = useAuth();
  const isAdmin = isAdminProp ?? isAdminFromAuth;

  return (
    <View style={[styles.root, { paddingTop: insets.top, backgroundColor: palette.background }]}>
      <NavHeader userRole={navRole ?? null} sellerType={sellerType ?? null} isAdmin={isAdmin} />
      <View style={styles.body}>
        <Text style={[styles.title, { color: palette.text }]}>{title}</Text>
        {subtitle ? <Text style={[styles.sub, { color: palette.icon }]}>{subtitle}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: { flex: 1, padding: 20, justifyContent: 'center' },
  title: { fontSize: 22, fontWeight: '700' },
  sub: { marginTop: 8, fontSize: 15, lineHeight: 22 },
});
