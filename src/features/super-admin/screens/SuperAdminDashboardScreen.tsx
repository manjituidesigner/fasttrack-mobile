import React from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowRight, BarChart3, FileCheck2, FileSearch } from 'lucide-react-native';
import { Button, Card } from '../../../components/ui';
import { colors } from '../../../theme/tokens';
import { SuperAdminShell } from '../components/SuperAdminShell';

export function SuperAdminDashboardScreen() {
  const router = useRouter();

  const goToSearchPage = () => {
    router.push('/super-admin/search');
  };

  const goToDashboardPage = () => {
    router.push('/super-admin/mis');
  };

  const goToAppStatusReportPage = () => {
    router.push('/super-admin/status-report');
  };

  return (
    <SuperAdminShell
      title="Home"
      subtitle="FastTrack Punjab Portal"
      activeKey="dashboard"
    >
      <View className="flex-row flex-wrap gap-4">
        {/* Card 1: Navigate to Search */}
        <Card className="w-full md:w-[48%]">
          <View className="flex-row items-center gap-4 mb-5">
            <View className="w-14 h-14 rounded-xl bg-primary-soft items-center justify-center">
              <FileSearch size={28} color={colors.primary.DEFAULT} />
            </View>
            <View className="flex-1">
              <Text className="font-bold text-lg text-primary leading-6">
                Navigate to{'\n'}Search
              </Text>
              <Text className="font-sans text-sm text-muted mt-1">
                Find specific data quickly through Search section
              </Text>
            </View>
          </View>
          <Button
            title="GO TO SEARCH"
            variant="primary"
            fullWidth
            rightIcon={<ArrowRight size={16} color="#FFFFFF" />}
            onPress={goToSearchPage}
          />
        </Card>

        {/* Card 2: Navigate to MIS Dashboard */}
        <Card className="w-full md:w-[48%]">
          <View className="flex-row items-center gap-4 mb-5">
            <View className="w-14 h-14 rounded-xl bg-warning-soft items-center justify-center">
              <BarChart3 size={28} color={colors.warning.DEFAULT} />
            </View>
            <View className="flex-1">
              <Text className="font-bold text-lg text-primary leading-6">
                Navigate to{'\n'}MIS Dashboard
              </Text>
              <Text className="font-sans text-sm text-muted mt-1">
                View key metrics, charts and data insights in personalized dashboard
              </Text>
            </View>
          </View>
          <Button
            title="GO TO MIS DASHBOARD"
            variant="secondary"
            fullWidth
            rightIcon={<ArrowRight size={16} color="#FFFFFF" />}
            onPress={goToDashboardPage}
          />
        </Card>

        {/* Card 3: Navigate to Application Status Report */}
        <Card className="w-full md:w-[48%]">
          <View className="flex-row items-center gap-4 mb-5">
            <View className="w-14 h-14 rounded-xl bg-success-soft items-center justify-center">
              <FileCheck2 size={28} color={colors.success.DEFAULT} />
            </View>
            <View className="flex-1">
              <Text className="font-bold text-lg text-primary leading-6">
                Navigate to{'\n'}Application Status Report
              </Text>
              <Text className="font-sans text-sm text-muted mt-1">
                View applications, clearances and other important data
              </Text>
            </View>
          </View>
          <Button
            title="GO TO APPLICATION STATUS REPORT"
            variant="outline"
            fullWidth
            rightIcon={<ArrowRight size={16} color={colors.text} />}
            onPress={goToAppStatusReportPage}
          />
        </Card>
      </View>
    </SuperAdminShell>
  );
}
