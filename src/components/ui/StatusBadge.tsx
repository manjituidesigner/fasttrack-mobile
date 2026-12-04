import React from 'react';
import { Text, View } from 'react-native';
import type { StatusVariant } from '../../types/common';

export interface StatusBadgeProps {
  label: string;
  variant?: StatusVariant;
}

const badgeStyles: Record<StatusVariant, { container: string; text: string }> = {
  primary: { container: 'bg-primary-soft border-primary-border', text: 'text-primary' },
  secondary: { container: 'bg-secondary-soft border-secondary-border', text: 'text-secondary' },
  success: { container: 'bg-success-soft border-success-border', text: 'text-success' },
  warning: { container: 'bg-warning-soft border-warning-border', text: 'text-warning' },
  danger: { container: 'bg-danger-soft border-danger-border', text: 'text-danger' },
  neutral: { container: 'bg-surfaceAlt border-border', text: 'text-muted' },
};

export function StatusBadge({ label, variant = 'neutral' }: StatusBadgeProps) {
  const style = badgeStyles[variant];
  return (
    <View className={['self-start rounded-full border px-2.5 py-1', style.container].join(' ')}>
      <Text className={['font-semibold text-xs', style.text].join(' ')}>{label}</Text>
    </View>
  );
}
