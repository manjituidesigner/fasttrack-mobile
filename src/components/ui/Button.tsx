import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  Text,
  View,
  type PressableProps,
} from 'react-native';
import { colors } from '../../theme/tokens';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends Omit<PressableProps, 'children'> {
  title: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
  className?: string;
}

const variantContainer: Record<ButtonVariant, string> = {
  primary: 'bg-primary border border-primary',
  secondary: 'bg-secondary border border-secondary',
  outline: 'bg-surface border border-border',
  ghost: 'bg-transparent border border-transparent',
  danger: 'bg-danger border border-danger',
};

const variantText: Record<ButtonVariant, string> = {
  primary: 'text-primary-foreground',
  secondary: 'text-secondary-foreground',
  outline: 'text-ink',
  ghost: 'text-primary',
  danger: 'text-danger-foreground',
};

const sizeContainer: Record<ButtonSize, string> = {
  sm: 'min-h-[36px] px-3 rounded-sm',
  md: 'min-h-[44px] px-4 rounded-md',
  lg: 'min-h-[50px] px-5 rounded-md',
};

const sizeText: Record<ButtonSize, string> = {
  sm: 'text-[13px]',
  md: 'text-[15px]',
  lg: 'text-[16px]',
};

export function Button({
  title,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  className = '',
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      className={[
        'flex-row items-center justify-center gap-2',
        variantContainer[variant],
        sizeContainer[size],
        fullWidth ? 'w-full' : 'self-start',
        isDisabled ? 'opacity-50' : 'active:opacity-85',
        className,
      ].join(' ')}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'outline' || variant === 'ghost' ? colors.primary.DEFAULT : '#FFFFFF'}
        />
      ) : (
        leftIcon
      )}
      <Text className={['font-semibold', variantText[variant], sizeText[size]].join(' ')}>
        {title}
      </Text>
      {!loading && rightIcon ? <View>{rightIcon}</View> : null}
    </Pressable>
  );
}
