import '../global.css';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from '@expo-google-fonts/inter';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ToastProvider } from '@/src/components/ui';
import { AuthProvider } from '@/src/features/auth';

export { ErrorBoundary } from 'expo-router';

if (Platform.OS !== 'web') {
  SplashScreen.preventAutoHideAsync();
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    if (error) {
      console.warn('Inter font load warning (using fallback):', error.message);
    }
  }, [error]);

  useEffect(() => {
    if (loaded && Platform.OS !== 'web') {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded && Platform.OS !== 'web') {
    return null;
  }

  return (
    <SafeAreaProvider>
      <ToastProvider>
        <AuthProvider>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="login" />
            <Stack.Screen name="profile" />
            <Stack.Screen name="unauthorized" />
            <Stack.Screen name="super-admin/index" />
            <Stack.Screen name="super-admin/departments" />
            <Stack.Screen name="super-admin/admins" />
            <Stack.Screen name="super-admin/officers" />
            <Stack.Screen name="super-admin/roles" />
            <Stack.Screen name="super-admin/masters" />
            <Stack.Screen name="super-admin/search" />
            <Stack.Screen name="super-admin/status-report" />
            <Stack.Screen name="super-admin/mis" />
            <Stack.Screen name="super-admin/rbms" />
            <Stack.Screen name="super-admin/timelines" />
            <Stack.Screen name="super-admin/meetings" />
            <Stack.Screen name="super-admin/content" />
            <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
          </Stack>
        </AuthProvider>
      </ToastProvider>
    </SafeAreaProvider>
  );
}
