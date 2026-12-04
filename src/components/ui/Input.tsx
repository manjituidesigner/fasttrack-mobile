import React, { useState } from 'react';
import {
  Pressable,
  Text,
  TextInput as RNTextInput,
  View,
  type TextInputProps as RNTextInputProps,
} from 'react-native';
import { Eye, EyeOff, Search, X } from 'lucide-react-native';
import { colors } from '../../theme/tokens';

export interface BaseInputProps extends RNTextInputProps {
  label?: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  leftIcon?: React.ReactNode;
  rightAdornment?: React.ReactNode;
  containerClassName?: string;
}

export function Input({
  label,
  error,
  helperText,
  required = false,
  leftIcon,
  rightAdornment,
  containerClassName = '',
  editable = true,
  ...rest
}: BaseInputProps) {
  const [focused, setFocused] = useState(false);

  const borderClass = error
    ? 'border-danger'
    : focused
      ? 'border-primary'
      : 'border-border';

  return (
    <View className={['w-full gap-1.5', containerClassName].join(' ')}>
      {label ? (
        <Text className="font-medium text-sm text-ink">
          {label}
          {required ? <Text className="text-danger"> *</Text> : null}
        </Text>
      ) : null}

      <View
        className={[
          'min-h-[46px] flex-row items-center rounded-md border bg-surface px-3.5 gap-2.5',
          borderClass,
          !editable ? 'bg-surfaceAlt opacity-70' : '',
        ].join(' ')}
      >
        {leftIcon ? <View>{leftIcon}</View> : null}
        <RNTextInput
          editable={editable}
          placeholderTextColor={colors.mutedText}
          onFocus={(e) => {
            setFocused(true);
            rest.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            rest.onBlur?.(e);
          }}
          className="flex-1 font-sans text-[15px] text-ink py-2.5 outline-none"
          {...rest}
        />
        {rightAdornment ? <View>{rightAdornment}</View> : null}
      </View>

      {error ? (
        <Text className="font-sans text-xs text-danger">{error}</Text>
      ) : helperText ? (
        <Text className="font-sans text-xs text-muted">{helperText}</Text>
      ) : null}
    </View>
  );
}

export function PasswordInput(props: Omit<BaseInputProps, 'secureTextEntry' | 'rightAdornment'>) {
  const [visible, setVisible] = useState(false);

  return (
    <Input
      secureTextEntry={!visible}
      autoCapitalize="none"
      autoCorrect={false}
      rightAdornment={
        <Pressable
          accessibilityLabel={visible ? 'Hide password' : 'Show password'}
          onPress={() => setVisible((prev) => !prev)}
          hitSlop={8}
        >
          {visible ? (
            <EyeOff size={18} color={colors.mutedText} />
          ) : (
            <Eye size={18} color={colors.mutedText} />
          )}
        </Pressable>
      }
      {...props}
    />
  );
}

export interface SearchInputProps extends Omit<BaseInputProps, 'leftIcon' | 'rightAdornment'> {
  onClear?: () => void;
}

export function SearchInput({ value, onClear, onChangeText, ...props }: SearchInputProps) {
  return (
    <Input
      value={value}
      onChangeText={onChangeText}
      placeholder={props.placeholder ?? 'Search...'}
      leftIcon={<Search size={18} color={colors.mutedText} />}
      rightAdornment={
        value && value.length > 0 ? (
          <Pressable
            accessibilityLabel="Clear search"
            onPress={() => {
              onChangeText?.('');
              onClear?.();
            }}
            hitSlop={8}
          >
            <X size={16} color={colors.mutedText} />
          </Pressable>
        ) : null
      }
      {...props}
    />
  );
}
