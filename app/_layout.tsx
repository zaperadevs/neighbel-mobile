import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { AccountStatusGate } from '@/components/AccountStatusGate';
import { AppBootstrapGate } from '@/components/AppBootstrapGate';
import { RouteRestorer } from '@/components/RouteRestorer';
import { AuthProvider } from '@/contexts/AuthContext';
import { SavedListingsProvider } from '@/contexts/SavedListingsContext';
import { useColorScheme } from '@/hooks/use-color-scheme';

const queryClient = new QueryClient();

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <SavedListingsProvider>
          <AppBootstrapGate>
            <AccountStatusGate>
              <RouteRestorer />
              <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
                <Stack screenOptions={{ headerShown: false }}>
                  <Stack.Screen name="index" />
                  <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
                </Stack>
                <StatusBar style="auto" />
              </ThemeProvider>
            </AccountStatusGate>
          </AppBootstrapGate>
        </SavedListingsProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
