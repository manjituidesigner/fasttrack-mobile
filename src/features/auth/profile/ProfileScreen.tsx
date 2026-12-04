import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { KeyRound, LogOut, RefreshCw, ShieldCheck } from 'lucide-react-native';
import { AppShell } from '../../../components/layout';
import { AppModal, Button, Card, PasswordInput, StatusBadge, useToast } from '../../../components/ui';
import type { ApiError } from '../../../types/common';
import { colors } from '../../../theme/tokens';
import { getAuthorizedNavItems } from '../permissions/rbac';
import { authService } from '../services/auth.service';
import { useAuth } from '../session/AuthProvider';

export function ProfileScreen() {
  const router = useRouter();
  const { user, tokenInfo, logout, refreshSession } = useAuth();
  const { showToast } = useToast();
  const [refreshing, setRefreshing] = useState(false);

  const [pwdModalOpen, setPwdModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPwd, setSavingPwd] = useState(false);

  if (!user) return null;

  const navItems = getAuthorizedNavItems(user);
  const fullName = [user.firstname, user.middlename, user.lastname].filter(Boolean).join(' ') || user.username;

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshSession();
      showToast({ type: 'success', title: 'Session refreshed' });
    } catch {
      showToast({ type: 'error', title: 'Unable to refresh session' });
    } finally {
      setRefreshing(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword) {
      showToast({ type: 'error', title: 'Please fill current and new password' });
      return;
    }
    if (newPassword.length < 6) {
      showToast({ type: 'error', title: 'New password must be at least 6 characters' });
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast({ type: 'error', title: 'New passwords do not match' });
      return;
    }
    setSavingPwd(true);
    try {
      await authService.changePassword({ currentPassword, newPassword });
      showToast({ type: 'success', title: 'Password updated successfully' });
      setPwdModalOpen(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      const apiErr = err as ApiError;
      showToast({ type: 'error', title: apiErr?.message || 'Failed to update password' });
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <AppShell
      title="Officer Profile & Access"
      subtitle={`${user.roleCategory} • ${user.username}`}
      navItems={navItems}
      activeNavKey="profile"
      onSelectNav={(item) => {
        if (item.href !== '/profile') {
          router.push(item.href as '/profile');
        }
      }}
      headerRight={
        <Button
          title="Sign Out"
          variant="outline"
          size="sm"
          leftIcon={<LogOut size={14} color={colors.text} />}
          onPress={handleLogout}
        />
      }
    >
      <Card
        title={fullName}
        subtitle={user.designationname || 'Government Portal User'}
        rightAction={<StatusBadge label={user.roleCategory} variant="primary" />}
      >
        <View className="gap-2.5">
          <Text className="font-sans text-sm text-ink">Username: {user.username}</Text>
          <Text className="font-sans text-sm text-ink">
            Department: {user.departmentname || 'Not assigned'}
          </Text>
          <Text className="font-sans text-sm text-ink">
            District: {user.districtname || 'State / All'}
          </Text>
          <Text className="font-sans text-sm text-ink">
            Role Codes: {user.roles.join(', ') || 'None'}
          </Text>
          {tokenInfo?.expiresAt ? (
            <Text className="font-sans text-xs text-muted">
              Session expires: {tokenInfo.expiresAt}
            </Text>
          ) : null}
        </View>
      </Card>

      <Card
        title="Granted Permissions"
        subtitle="Verified by backend RBAC middleware"
        rightAction={<ShieldCheck size={20} color={colors.success.DEFAULT} />}
      >
        <View className="flex-row flex-wrap gap-2 mb-4">
          {user.permissions.map((perm) => (
            <StatusBadge key={perm} label={perm} variant="success" />
          ))}
        </View>

        <View className="flex-row flex-wrap gap-2.5">
          <Button
            title="Refresh Session Token"
            variant="secondary"
            size="sm"
            loading={refreshing}
            leftIcon={<RefreshCw size={14} color="#FFFFFF" />}
            onPress={handleRefresh}
          />
          <Button
            title="Change Password"
            variant="outline"
            size="sm"
            leftIcon={<KeyRound size={14} color={colors.text} />}
            onPress={() => setPwdModalOpen(true)}
          />
        </View>
      </Card>

      <AppModal
        visible={pwdModalOpen}
        title="Change Password"
        onClose={() => setPwdModalOpen(false)}
        footer={
          <>
            <Button title="Cancel" variant="outline" size="sm" onPress={() => setPwdModalOpen(false)} />
            <Button title="Update Password" size="sm" loading={savingPwd} onPress={handleChangePassword} />
          </>
        }
      >
        <View className="gap-3.5">
          <PasswordInput
            label="Current Password"
            required
            value={currentPassword}
            onChangeText={setCurrentPassword}
            placeholder="Enter current password"
          />
          <PasswordInput
            label="New Password"
            required
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder="Minimum 6 characters"
          />
          <PasswordInput
            label="Confirm New Password"
            required
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Re-enter new password"
          />
        </View>
      </AppModal>
    </AppShell>
  );
}
