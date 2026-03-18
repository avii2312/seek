import { useEffect } from 'react';
import { Stack, useNavigationContainerRef } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from '../src/stores';
import { useDeepLinks, parseDeepLink } from '../src/hooks/useDeepLinks';
import * as Linking from 'expo-linking';
import { Platform } from 'react-native';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 2,
    },
  },
});

// Deep link handling component
function DeepLinkHandler() {
  useDeepLinks();
  return null;
}

export default function RootLayout() {
  const checkAuth = useAuthStore((state) => state.checkAuth);
  const navigationRef = useNavigationContainerRef();

  useEffect(() => {
    // Check authentication status on app start
    checkAuth();
    
    // Handle initial URL if app was launched via deep link
    const handleInitialURL = async () => {
      const initialUrl = await Linking.getInitialURL();
      if (initialUrl) {
        const link = parseDeepLink(initialUrl);
        // Navigation will be handled by useDeepLinks hook
      }
    };
    
    handleInitialURL();
  }, [checkAuth]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <StatusBar style="dark" />
          <DeepLinkHandler />
          <Stack
            initialRouteName="index"
            screenOptions={{
              headerShown: false,
              animation: 'slide_from_right',
              gestureEnabled: true,
            }}
          >
            <Stack.Screen name="index" />
            <Stack.Screen name="(auth)" options={{ animation: 'fade' }} />
            <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
          </Stack>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
