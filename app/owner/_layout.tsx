import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Redirect, Slot } from 'expo-router';

import { useAuth } from '@/contexts/AuthContext';

export default function OwnerProfileLayout() {
  const { user, profile, isLoading, isAdmin, getRedirectPath } = useAuth();

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!user) {
    return <Redirect href="/login" />;
  }

  if (isAdmin || profile?.role === 'buyer') {
    return <Slot />;
  }

  return <Redirect href={getRedirectPath() as never} />;
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
