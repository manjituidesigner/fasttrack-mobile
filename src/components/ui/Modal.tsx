import React from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { X } from 'lucide-react-native';
import { colors, shadows } from '../../theme/tokens';
import { Button } from './Button';

export interface AppModalProps {
  visible: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function AppModal({
  visible,
  title,
  subtitle,
  onClose,
  children,
  footer,
}: AppModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable
        onPress={onClose}
        className="flex-1 bg-black/45 justify-center items-center p-4"
      >
        <Pressable
          onPress={() => {}}
          style={shadows.lg}
          className="w-full max-w-lg max-h-[85%] rounded-xl bg-surface border border-border overflow-hidden"
        >
          <View className="flex-row items-start justify-between gap-3 px-5 py-4 border-b border-border">
            <View className="flex-1">
              <Text className="font-semibold text-lg text-ink">{title}</Text>
              {subtitle ? <Text className="font-sans text-xs text-muted mt-0.5">{subtitle}</Text> : null}
            </View>
            <Pressable accessibilityLabel="Close modal" onPress={onClose} hitSlop={8}>
              <X size={20} color={colors.mutedText} />
            </Pressable>
          </View>

          <ScrollView className="px-5 py-4">{children}</ScrollView>

          {footer ? (
            <View className="flex-row items-center justify-end gap-3 px-5 py-3.5 border-t border-border bg-background">
              {footer}
            </View>
          ) : null}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

export interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <AppModal
      visible={visible}
      title={title}
      onClose={onCancel}
      footer={
        <>
          <Button title={cancelLabel} variant="outline" size="sm" onPress={onCancel} disabled={loading} />
          <Button
            title={confirmLabel}
            variant={destructive ? 'danger' : 'primary'}
            size="sm"
            loading={loading}
            onPress={onConfirm}
          />
        </>
      }
    >
      <Text className="font-sans text-sm text-ink leading-5">{message}</Text>
    </AppModal>
  );
}
