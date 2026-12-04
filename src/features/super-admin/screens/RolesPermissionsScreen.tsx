import React, { useCallback, useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { RefreshCw } from 'lucide-react-native';
import { Button, Card, ErrorState, Loader, StatusBadge } from '../../../components/ui';
import { colors } from '../../../theme/tokens';
import type { ApiError } from '../../../types/common';
import { SuperAdminShell } from '../components/SuperAdminShell';
import { superAdminService } from '../services/superAdmin.service';
import type { RolesOverviewData } from '../types/superAdmin.types';

export function RolesPermissionsScreen() {
  const [data, setData] = useState<RolesOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadRoles = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await superAdminService.listRoles();
      setData(res.data);
    } catch (err) {
      const apiErr = err as ApiError;
      setError(apiErr?.message || 'Failed to load roles and permissions');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRoles();
  }, [loadRoles]);

  return (
    <SuperAdminShell
      title="Roles & Permissions"
      subtitle="Verified RBAC role groups, role codes, and backend permissions"
      activeKey="roles"
      headerRight={
        <Button
          title="Refresh"
          variant="outline"
          size="sm"
          leftIcon={<RefreshCw size={14} color={colors.text} />}
          onPress={loadRoles}
        />
      }
    >
      {loading ? (
        <Loader label="Loading RBAC matrix..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadRoles} />
      ) : (
        <View className="gap-4">
          {data?.groups.map((group) => (
            <Card
              key={group.category}
              title={group.category}
              subtitle={`${group.roles.length} role codes • ${group.permissions.length} permissions`}
              rightAction={<StatusBadge label="RBAC Active" variant="primary" />}
            >
              <View className="gap-3">
                <View>
                  <Text className="font-semibold text-xs text-muted uppercase mb-1.5">
                    Assigned Permissions
                  </Text>
                  <View className="flex-row flex-wrap gap-1.5">
                    {group.permissions.map((perm) => (
                      <StatusBadge key={perm} label={perm} variant="success" />
                    ))}
                  </View>
                </View>

                <View>
                  <Text className="font-semibold text-xs text-muted uppercase mb-1.5">
                    Role Codes (Active Users)
                  </Text>
                  <View className="flex-row flex-wrap gap-1.5">
                    {group.roles.map((r) => (
                      <StatusBadge
                        key={r.code}
                        label={`${r.code} (${r.userCount})`}
                        variant={r.userCount > 0 ? 'secondary' : 'neutral'}
                      />
                    ))}
                  </View>
                </View>
              </View>
            </Card>
          ))}
        </View>
      )}
    </SuperAdminShell>
  );
}
