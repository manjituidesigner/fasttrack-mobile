import React from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ShieldAlert } from 'lucide-react-native';
import { Button, Card } from '../../../components/ui';
import { colors } from '../../../theme/tokens';
import { useAuth } from '../session/AuthProvider';

export function UnauthorizedScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();

  return (
    <SafeAreaView className="flex-1 bg-background justify-center items-center p-4">
      <View className="w-full max-w-md">
        <Card>
          <View className="items-center gap-3 py-4">
            <View className="w-12 h-12 rounded-full bg-danger-soft items-center justify-center">
              <ShieldAlert size={24} color={colors.danger.DEFAULT} />
            </View>
            <Text className="font-bold text-xl text-ink text-center">Access Denied</Text>
            <Text className="font-sans text-sm text-muted text-center">
              {user?.roleCategory === 'INVESTOR'
                ? 'Investor Portal module is scheduled for Phase 08. Please use an Officer or Admin account.'
                : 'You do not have permission to view this section.'}
            </Text>
            <View className="flex-row gap-3 pt-2">
              {user && user.roleCategory !== 'INVESTOR' ? (
                <Button
                  title="Go to Profile"
                  variant="primary"
                  size="sm"
                  onPress={() => router.replace('/profile')}
                />
              ) : null}
              <Button
                title="Sign Out"
                variant="outline"
                size="sm"
                onPress={async () => {
                  await logout();
                  router.replace('/login');
                }}
              />
            </View>
          </View>
        </Card>
      </View>
    </SafeAreaView>
  );
}
