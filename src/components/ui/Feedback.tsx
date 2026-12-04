import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { AlertTriangle, Inbox } from 'lucide-react-native';
import { colors } from '../../theme/tokens';
import { Button } from './Button';

export interface LoaderProps {
  label?: string;
}

export function Loader({ label = 'Loading...' }: LoaderProps) {
  return (
    <View className="items-center justify-center py-8 gap-3">
      <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
      <Text className="font-medium text-sm text-muted">{label}</Text>
    </View>
  );
}

export interface EmptyStateProps {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <View className="items-center justify-center rounded-lg border border-dashed border-border bg-surface px-6 py-10 gap-2">
      <View className="w-12 h-12 rounded-full bg-surfaceAlt items-center justify-center mb-1">
        <Inbox size={24} color={colors.mutedText} />
      </View>
      <Text className="font-semibold text-base text-ink text-center">{title}</Text>
      {description ? (
        <Text className="font-sans text-sm text-muted text-center max-w-sm">{description}</Text>
      ) : null}
      {actionLabel && onAction ? (
        <View className="mt-2">
          <Button title={actionLabel} variant="outline" size="sm" onPress={onAction} />
        </View>
      ) : null}
    </View>
  );
}

export interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <View className="items-center justify-center rounded-lg border border-danger-border bg-danger-soft px-6 py-8 gap-2">
      <AlertTriangle size={28} color={colors.danger.DEFAULT} />
      <Text className="font-semibold text-base text-danger text-center">{title}</Text>
      <Text className="font-sans text-sm text-ink text-center max-w-sm">{message}</Text>
      {onRetry ? (
        <View className="mt-2">
          <Button title="Retry" variant="danger" size="sm" onPress={onRetry} />
        </View>
      ) : null}
    </View>
  );
}
