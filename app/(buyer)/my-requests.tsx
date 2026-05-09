import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NavHeader } from '@/components/NavHeader';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useBuyerTourRequests } from '@/hooks/useBuyerTourRequests';

export default function MyRequestsScreen() {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const insets = useSafeAreaInsets();
  const { requests, isLoading, error } = useBuyerTourRequests();

  return (
    <View style={[styles.root, { paddingTop: insets.top, backgroundColor: palette.background }]}>
      <NavHeader userRole="buyer" />
      {isLoading ? (
        <Text style={{ color: palette.icon, padding: 16 }}>Loading</Text>
      ) : error ? (
        <Text style={{ color: palette.destructive, padding: 16 }}>{error.message}</Text>
      ) : (
        <FlatList
          data={requests}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={{ color: palette.icon, padding: 16 }}>No tour requests yet.</Text>}
          renderItem={({ item }) => (
            <View style={[styles.card, { borderColor: palette.border, backgroundColor: palette.card }]}>
              <Text style={{ color: palette.text, fontWeight: '600' }}>
                {item.listing?.address_line1 ?? 'Listing'}
              </Text>
              <Text style={{ color: palette.icon, marginTop: 4 }}>Status: {item.status}</Text>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  list: { padding: 16, gap: 12, paddingBottom: 32 },
  card: { padding: 14, borderRadius: 10, borderWidth: 1 },
});
