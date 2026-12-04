import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, type Href } from 'expo-router';
import {
  BarChart3,
  Building2,
  Calendar,
  ChevronDown,
  ChevronRight,
  Clock,
  FileCheck2,
  FileSearch,
  Globe,
  Home,
  LogOut,
  Menu,
  MessageSquare,
  Shield,
  Sliders,
  User,
  Users,
  X,
} from 'lucide-react-native';
import { Header } from '../../../components/layout';
import { Button, StatusBadge, useToast } from '../../../components/ui';
import { colors, shadows } from '../../../theme/tokens';
import { useResponsive } from '../../../utils/responsive';
import { ProtectedRoute, useAuth } from '../../auth';

interface MenuEntry {
  key: string;
  label: string;
  href?: string;
  phaseNote?: string;
  icon: React.ReactNode;
  children?: Array<{ key: string; label: string; href?: string; phaseNote?: string }>;
}

const PORTAL_MENU: MenuEntry[] = [
  { key: 'dashboard', label: 'Home', href: '/super-admin', icon: <Home size={17} color={colors.primary.DEFAULT} /> },
  { key: 'mis', label: 'MIS Dashboard', href: '/super-admin/mis', icon: <BarChart3 size={17} color={colors.primary.DEFAULT} /> },
  { key: 'rbms', label: 'RBMS Dashboard', href: '/super-admin/rbms', icon: <BarChart3 size={17} color={colors.primary.DEFAULT} /> },
  { key: 'ca-firms', label: 'CA Firms', phaseNote: 'Phase 04', icon: <Globe size={17} color={colors.mutedText} /> },
  { key: 'cis', label: 'CIS', phaseNote: 'Phase 04', icon: <Globe size={17} color={colors.mutedText} /> },
  { key: 'investor-tracker', label: 'Investor Tracker', phaseNote: 'Phase 04', icon: <FileSearch size={17} color={colors.mutedText} /> },
  { key: 'timelines', label: 'Timelines & Workflow', href: '/super-admin/timelines', icon: <Clock size={17} color={colors.primary.DEFAULT} /> },
  {
    key: 'user-mgmt',
    label: 'User Management',
    icon: <Users size={17} color={colors.primary.DEFAULT} />,
    children: [
      { key: 'admins', label: 'Admin Management', href: '/super-admin/admins' },
      { key: 'officers', label: 'Officer Management', href: '/super-admin/officers' },
      { key: 'roles', label: 'Roles & Permissions', href: '/super-admin/roles' },
    ],
  },
  {
    key: 'masters-group',
    label: 'Masters',
    icon: <Sliders size={17} color={colors.primary.DEFAULT} />,
    children: [
      { key: 'departments', label: 'Departments', href: '/super-admin/departments' },
      { key: 'masters', label: 'Designations, Districts & Statuses', href: '/super-admin/masters' },
    ],
  },
  { key: 'website-content', label: 'WebSite Content', href: '/super-admin/content', icon: <Globe size={17} color={colors.primary.DEFAULT} /> },
  { key: 'app-config', label: 'Application Config.', phaseNote: 'Phase 04', icon: <Sliders size={17} color={colors.mutedText} /> },
  { key: 'search', label: 'Search', href: '/super-admin/search', icon: <FileSearch size={17} color={colors.primary.DEFAULT} /> },
  { key: 'icaf-2022', label: 'I-CAFs 2022 Dashboard', phaseNote: 'Phase 04', icon: <FileCheck2 size={17} color={colors.mutedText} /> },
  { key: 'integrated-portals', label: 'Integrated Portals', phaseNote: 'Phase 04', icon: <Globe size={17} color={colors.mutedText} /> },
  { key: 'status-report', label: 'Application Status Report', href: '/super-admin/status-report', icon: <BarChart3 size={17} color={colors.primary.DEFAULT} /> },
  { key: 'meetings', label: 'Meeting Schedule', href: '/super-admin/meetings', icon: <Calendar size={17} color={colors.primary.DEFAULT} /> },
  { key: 'grievance', label: 'Query / Grievance', phaseNote: 'Phase 07', icon: <MessageSquare size={17} color={colors.mutedText} /> },
  { key: 'clearance-update', label: 'Clearance Update', phaseNote: 'Phase 06', icon: <FileCheck2 size={17} color={colors.mutedText} /> },
  { key: 'whatsapp-bot', label: 'WhatsApp Bot Dashboard', phaseNote: 'Phase 07', icon: <MessageSquare size={17} color={colors.mutedText} /> },
];

export interface SuperAdminShellProps {
  title: string;
  subtitle?: string;
  activeKey:
    | 'dashboard'
    | 'mis'
    | 'rbms'
    | 'timelines'
    | 'website-content'
    | 'meetings'
    | 'departments'
    | 'admins'
    | 'officers'
    | 'roles'
    | 'masters'
    | 'search'
    | 'status-report';
  headerRight?: React.ReactNode;
  children: React.ReactNode;
}

export function SuperAdminShell({
  title,
  subtitle,
  activeKey,
  headerRight,
  children,
}: SuperAdminShellProps) {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { isDesktop } = useResponsive();
  const { showToast } = useToast();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    'user-mgmt': true,
    'masters-group': true,
  });

  const handleNav = (href?: string, label?: string, phaseNote?: string) => {
    setDrawerOpen(false);
    if (href) {
      router.push(href as Href);
      return;
    }
    showToast({
      type: 'info',
      title: label || 'Module',
      description: `Scheduled for ${phaseNote || 'upcoming phase'}.`,
    });
  };

  const renderMenuList = () => (
    <ScrollView className="flex-1 px-2.5 py-3">
      {user ? (
        <View className="rounded-lg bg-primary-soft border border-primary-border p-3 mb-3">
          <Text className="font-bold text-sm text-ink" numberOfLines={1}>
            {user.firstname ? `${user.firstname} ${user.lastname}`.trim() : user.username}
          </Text>
          <Text className="font-semibold text-[11px] text-primary mt-0.5">
            {user.designationname || 'ADMINISTRATOR'} • {user.roles.join(', ')}
          </Text>
        </View>
      ) : null}

      <View className="gap-1 pb-6">
        {PORTAL_MENU.map((item) => {
          const isGroup = Boolean(item.children?.length);
          const isExpanded = Boolean(expandedGroups[item.key]);
          const isActive = item.key === activeKey;

          if (isGroup) {
            return (
              <View key={item.key} className="gap-0.5">
                <Pressable
                  onPress={() =>
                    setExpandedGroups((prev) => ({ ...prev, [item.key]: !prev[item.key] }))
                  }
                  className="flex-row items-center justify-between rounded-md px-3 py-2.5 bg-surface active:bg-surfaceAlt"
                >
                  <View className="flex-row items-center gap-2.5 flex-1">
                    {item.icon}
                    <Text className="font-semibold text-sm text-ink">{item.label}</Text>
                  </View>
                  {isExpanded ? (
                    <ChevronDown size={15} color={colors.mutedText} />
                  ) : (
                    <ChevronRight size={15} color={colors.mutedText} />
                  )}
                </Pressable>

                {isExpanded ? (
                  <View className="pl-7 gap-0.5">
                    {item.children!.map((child) => {
                      const childActive = child.key === activeKey;
                      return (
                        <Pressable
                          key={child.key}
                          onPress={() => handleNav(child.href, child.label, child.phaseNote)}
                          className={[
                            'rounded-md px-3 py-2',
                            childActive ? 'bg-primary-soft' : 'bg-transparent',
                          ].join(' ')}
                        >
                          <Text
                            className={
                              childActive
                                ? 'font-semibold text-xs text-primary'
                                : 'font-medium text-xs text-secondary'
                            }
                          >
                            {child.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                ) : null}
              </View>
            );
          }

          return (
            <Pressable
              key={item.key}
              onPress={() => handleNav(item.href, item.label, item.phaseNote)}
              className={[
                'flex-row items-center justify-between rounded-md px-3 py-2.5',
                isActive ? 'bg-primary-soft' : 'bg-transparent active:bg-surfaceAlt',
              ].join(' ')}
            >
              <View className="flex-row items-center gap-2.5 flex-1">
                {item.icon}
                <Text
                  className={
                    isActive
                      ? 'font-semibold text-sm text-primary'
                      : 'font-medium text-sm text-secondary'
                  }
                  numberOfLines={1}
                >
                  {item.label}
                </Text>
              </View>
              {item.phaseNote ? <StatusBadge label={item.phaseNote} variant="neutral" /> : null}
            </Pressable>
          );
        })}

        <View className="mt-3 pt-3 border-t border-border gap-1">
          <Pressable
            onPress={() => handleNav('/profile')}
            className="flex-row items-center gap-2.5 rounded-md px-3 py-2.5 active:bg-surfaceAlt"
          >
            <User size={17} color={colors.primary.DEFAULT} />
            <Text className="font-medium text-sm text-ink">My Account / Profile</Text>
          </Pressable>
          <Pressable
            onPress={async () => {
              setDrawerOpen(false);
              await logout();
              router.replace('/login');
            }}
            className="flex-row items-center gap-2.5 rounded-md px-3 py-2.5 active:bg-danger-soft"
          >
            <LogOut size={17} color={colors.danger.DEFAULT} />
            <Text className="font-semibold text-sm text-danger">Logout</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );

  return (
    <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMN']}>
      <SafeAreaView className="flex-1 bg-background">
        <View className="flex-1 flex-row">
          {isDesktop ? (
            <View className="w-64 bg-surface border-r border-border">
              <View className="px-4 py-4 border-b border-border flex-row items-center gap-2.5">
                <View className="w-8 h-8 rounded-lg bg-primary items-center justify-center">
                  <Shield size={16} color="#FFFFFF" />
                </View>
                <View className="flex-1">
                  <Text className="font-bold text-sm text-primary">FastTrack Punjab</Text>
                  <Text className="font-sans text-[11px] text-muted">Portal Management</Text>
                </View>
              </View>
              {renderMenuList()}
            </View>
          ) : null}

          <View className="flex-1">
            <Header
              title={title}
              subtitle={subtitle}
              onBack={
                activeKey !== 'dashboard'
                  ? () => (router.canGoBack?.() ? router.back() : router.replace('/super-admin'))
                  : undefined
              }
              rightSlot={headerRight ? <View className="flex-row items-center gap-2">{headerRight}</View> : undefined}
            />

            <ScrollView
              className="flex-1"
              contentContainerClassName="p-4 md:p-6 gap-5 max-w-7xl w-full self-center"
            >
              {children}
            </ScrollView>

            {!isDesktop ? (
              <View className="flex-row items-center justify-around bg-surface border-t border-border py-2 px-2">
                <Pressable
                  onPress={() => handleNav('/super-admin')}
                  className="flex-1 items-center py-1 gap-0.5"
                >
                  <Home size={18} color={activeKey === 'dashboard' ? colors.primary.DEFAULT : colors.mutedText} />
                  <Text className={activeKey === 'dashboard' ? 'font-semibold text-[11px] text-primary' : 'font-medium text-[11px] text-muted'}>
                    Home
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => handleNav('/super-admin/departments')}
                  className="flex-1 items-center py-1 gap-0.5"
                >
                  <Building2 size={18} color={activeKey === 'departments' ? colors.primary.DEFAULT : colors.mutedText} />
                  <Text className={activeKey === 'departments' ? 'font-semibold text-[11px] text-primary' : 'font-medium text-[11px] text-muted'}>
                    Depts
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => handleNav('/super-admin/officers')}
                  className="flex-1 items-center py-1 gap-0.5"
                >
                  <Users size={18} color={activeKey === 'officers' || activeKey === 'admins' ? colors.primary.DEFAULT : colors.mutedText} />
                  <Text className={activeKey === 'officers' || activeKey === 'admins' ? 'font-semibold text-[11px] text-primary' : 'font-medium text-[11px] text-muted'}>
                    Users
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setDrawerOpen(true)}
                  className="flex-1 items-center py-1 gap-0.5"
                >
                  <Menu size={18} color={colors.mutedText} />
                  <Text className="font-medium text-[11px] text-muted">Menu</Text>
                </Pressable>
              </View>
            ) : null}
          </View>
        </View>

        <Modal
          visible={drawerOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setDrawerOpen(false)}
        >
          <View className="flex-1 flex-row bg-black/45">
            <View style={shadows.lg} className="w-80 max-w-[85%] bg-surface h-full">
              <SafeAreaView className="flex-1">
                <View className="px-4 py-3.5 border-b border-border flex-row items-center justify-between">
                  <View className="flex-row items-center gap-2">
                    <Shield size={18} color={colors.primary.DEFAULT} />
                    <Text className="font-bold text-base text-primary">Portal Menu</Text>
                  </View>
                  <Pressable onPress={() => setDrawerOpen(false)} hitSlop={8}>
                    <X size={20} color={colors.mutedText} />
                  </Pressable>
                </View>
                {renderMenuList()}
              </SafeAreaView>
            </View>
            <Pressable className="flex-1" onPress={() => setDrawerOpen(false)} />
          </View>
        </Modal>
      </SafeAreaView>
    </ProtectedRoute>
  );
}
