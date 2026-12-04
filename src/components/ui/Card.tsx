import React from 'react';
import { Text, View, type ViewProps } from 'react-native';
import { shadows } from '../../theme/tokens';

export interface CardProps extends ViewProps {
  title?: string;
  subtitle?: string;
  rightAction?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function Card({
  title,
  subtitle,
  rightAction,
  children,
  className = '',
  style,
  ...rest
}: CardProps) {
  return (
    <View
      style={[shadows.sm, style]}
      className={['rounded-lg bg-surface border border-border p-4', className].join(' ')}
      {...rest}
    >
      {title || subtitle || rightAction ? (
        <View className="flex-row items-start justify-between gap-3 mb-3">
          <View className="flex-1">
            {title ? <Text className="font-semibold text-base text-ink">{title}</Text> : null}
            {subtitle ? <Text className="font-sans text-xs text-muted mt-0.5">{subtitle}</Text> : null}
          </View>
          {rightAction ? <View>{rightAction}</View> : null}
        </View>
      ) : null}
      {children}
    </View>
  );
}
