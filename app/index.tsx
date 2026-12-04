import React, { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Loader } from '@/src/components/ui';
import { getHomeRouteForRole, useAuth } from '@/src/features/auth';

export default function IndexGateScreen() {
  const router = useRouter();
  const { user, isAuthenticated, isBootstrapping } = useAuth();

  useEffect(() => {
    if (isBootstrapping) return;
    if (!isAuthenticated) {
      router.replace('/login');
      return;
    }
    router.replace(getHomeRouteForRole(user) as '/profile' | '/unauthorized');
  }, [isBootstrapping, isAuthenticated, user, router]);

  return (
    <SafeAreaView className="flex-1 bg-background justify-center items-center">
      <Loader label="Checking authentication..." />
    </SafeAreaView>
  );
}
