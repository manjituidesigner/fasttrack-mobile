import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Bell,
  CheckSquare,
  FileText,
  LayoutDashboard,
  Settings,
  Users,
} from 'lucide-react-native';
import { colors } from '../../theme/tokens';
import type { NavItem } from '../../types/common';
import { useResponsive } from '../../utils/responsive';

function NavIcon({ name, active }: { name: NavItem['iconName']; active: boolean }) {
  const color = active ? colors.primary.DEFAULT : colors.mutedText;
  const size = 18;
  switch (name) {
    case 'LayoutDashboard':
      return <LayoutDashboard size={size} color={color} />;
    case 'FileText':
      return <FileText size={size} color={color} />;
    case 'CheckSquare':
      return <CheckSquare size={size} color={color} />;
    case 'Users':
      return <Users size={size} color={color} />;
    case 'Settings':
      return <Settings size={size} color={color} />;
    case 'Bell':
      return <Bell size={size} color={color} />;
  }
}

export interface HeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  rightSlot?: React.ReactNode;
}

export function Header({ title, subtitle, onBack, rightSlot }: HeaderProps) {
  return (
    <View className="flex-row items-center justify-between bg-surface border-b border-border px-4 md:px-6 py-3.5 gap-2.5">
      {onBack ? (
        <Pressable
          accessibilityLabel="Go back"
          onPress={onBack}
          hitSlop={8}
          className="h-8 w-8 rounded-full border border-border bg-surfaceAlt items-center justify-center"
        >
          <ArrowLeft size={16} color={colors.text} />
        </Pressable>
      ) : null}
      <View className="flex-1">
        <Text className="font-bold text-lg text-ink" numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text className="font-sans text-xs text-muted mt-0.5" numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {rightSlot ? <View className="flex-row items-center gap-2">{rightSlot}</View> : null}
    </View>
  );
}

export interface SidebarProps {
  items: NavItem[];
  activeKey: string;
  onSelect: (item: NavItem) => void;
}

export function Sidebar({ items, activeKey, onSelect }: SidebarProps) {
  return (
    <View className="w-64 bg-surface border-r border-border py-5 px-3">
      <View className="px-3 mb-6">
        <Text className="font-bold text-base text-primary">FastTrack Punjab</Text>
        <Text className="font-sans text-xs text-muted mt-0.5">Industrial Approval Portal</Text>
      </View>
      <View className="gap-1">
        {items.map((item) => {
          const active = item.key === activeKey;
          return (
            <Pressable
              key={item.key}
              onPress={() => onSelect(item)}
              className={[
                'flex-row items-center gap-3 rounded-md px-3 py-2.5',
                active ? 'bg-primary-soft' : 'bg-transparent',
              ].join(' ')}
            >
              <NavIcon name={item.iconName} active={active} />
              <Text
                className={
                  active ? 'font-semibold text-sm text-primary' : 'font-medium text-sm text-secondary'
                }
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export interface BottomNavProps {
  items: NavItem[];
  activeKey: string;
  onSelect: (item: NavItem) => void;
}

export function BottomNav({ items, activeKey, onSelect }: BottomNavProps) {
  return (
    <View className="flex-row items-center justify-around bg-surface border-t border-border py-2 px-2">
      {items.slice(0, 5).map((item) => {
        const active = item.key === activeKey;
        return (
          <Pressable
            key={item.key}
            onPress={() => onSelect(item)}
            className="flex-1 items-center justify-center py-1 gap-1"
          >
            <NavIcon name={item.iconName} active={active} />
            <Text
              numberOfLines={1}
              className={active ? 'font-semibold text-[11px] text-primary' : 'font-medium text-[11px] text-muted'}
            >
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export interface AppShellProps {
  title: string;
  subtitle?: string;
  navItems: NavItem[];
  activeNavKey: string;
  onSelectNav: (item: NavItem) => void;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
}

export function AppShell({
  title,
  subtitle,
  navItems,
  activeNavKey,
  onSelectNav,
  headerRight,
  children,
}: AppShellProps) {
  const { isDesktop } = useResponsive();

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-1 flex-row">
        {isDesktop ? (
          <Sidebar items={navItems} activeKey={activeNavKey} onSelect={onSelectNav} />
        ) : null}

        <View className="flex-1">
          <Header title={title} subtitle={subtitle} rightSlot={headerRight} />
          <ScrollView
            className="flex-1"
            contentContainerClassName="p-4 md:p-6 gap-5 max-w-7xl w-full self-center"
          >
            {children}
          </ScrollView>
          {!isDesktop ? (
            <BottomNav items={navItems} activeKey={activeNavKey} onSelect={onSelectNav} />
          ) : null}
        </View>
      </View>
    </SafeAreaView>
  );
}
