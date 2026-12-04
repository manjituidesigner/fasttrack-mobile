import React, { createContext, useCallback, useContext, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { AlertCircle, CheckCircle2, Info, X, XCircle } from 'lucide-react-native';
import { colors, shadows } from '../../theme/tokens';
import type { ToastMessage, ToastType } from '../../types/common';

interface ToastContextValue {
  showToast: (toast: Omit<ToastMessage, 'id'>) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const toastMeta: Record<ToastType, { border: string; icon: React.ReactNode }> = {
  success: { border: 'border-success-border', icon: <CheckCircle2 size={18} color={colors.success.DEFAULT} /> },
  error: { border: 'border-danger-border', icon: <XCircle size={18} color={colors.danger.DEFAULT} /> },
  warning: { border: 'border-warning-border', icon: <AlertCircle size={18} color={colors.warning.DEFAULT} /> },
  info: { border: 'border-primary-border', icon: <Info size={18} color={colors.primary.DEFAULT} /> },
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { ...toast, id }]);
      setTimeout(() => dismiss(id), 4000);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      <View className="flex-1">
        {children}
        <View
          pointerEvents="box-none"
          className="absolute top-4 right-4 left-4 md:left-auto md:w-96 gap-2 z-50"
        >
          {toasts.map((t) => {
            const meta = toastMeta[t.type];
            return (
              <View
                key={t.id}
                style={shadows.md}
                className={[
                  'flex-row items-start gap-3 rounded-lg border bg-surface px-4 py-3',
                  meta.border,
                ].join(' ')}
              >
                <View className="mt-0.5">{meta.icon}</View>
                <View className="flex-1">
                  <Text className="font-semibold text-sm text-ink">{t.title}</Text>
                  {t.description ? (
                    <Text className="font-sans text-xs text-muted mt-0.5">{t.description}</Text>
                  ) : null}
                </View>
                <Pressable accessibilityLabel="Dismiss notification" onPress={() => dismiss(t.id)} hitSlop={8}>
                  <X size={16} color={colors.mutedText} />
                </Pressable>
              </View>
            );
          })}
        </View>
      </View>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}
