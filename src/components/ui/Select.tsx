import React, { useState } from 'react';
import { FlatList, Modal, Pressable, Text, View } from 'react-native';
import { Calendar, Check, ChevronDown, X } from 'lucide-react-native';
import { colors } from '../../theme/tokens';
import type { SelectOption } from '../../types/common';
import { Input } from './Input';

export interface DropdownProps<T = string> {
  label?: string;
  placeholder?: string;
  value?: T;
  options: Array<SelectOption<T>>;
  onChange: (value: T) => void;
  error?: string;
  required?: boolean;
  disabled?: boolean;
}

export function Dropdown<T = string>({
  label,
  placeholder = 'Select an option',
  value,
  options,
  onChange,
  error,
  required = false,
  disabled = false,
}: DropdownProps<T>) {
  const [open, setOpen] = useState(false);
  const selected = options.find((opt) => opt.value === value);

  return (
    <View className="w-full gap-1.5">
      {label ? (
        <Text className="font-medium text-sm text-ink">
          {label}
          {required ? <Text className="text-danger"> *</Text> : null}
        </Text>
      ) : null}

      <Pressable
        accessibilityRole="button"
        disabled={disabled}
        onPress={() => setOpen(true)}
        className={[
          'min-h-[46px] flex-row items-center justify-between rounded-md border bg-surface px-3.5',
          error ? 'border-danger' : 'border-border',
          disabled ? 'opacity-60 bg-surfaceAlt' : '',
        ].join(' ')}
      >
        <Text className={selected ? 'font-sans text-[15px] text-ink' : 'font-sans text-[15px] text-muted'}>
          {selected ? selected.label : placeholder}
        </Text>
        <ChevronDown size={18} color={colors.mutedText} />
      </Pressable>

      {error ? <Text className="font-sans text-xs text-danger">{error}</Text> : null}

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable
          className="flex-1 bg-black/40 justify-center items-center p-4"
          onPress={() => setOpen(false)}
        >
          <Pressable
            className="w-full max-w-md max-h-[70%] rounded-xl bg-surface border border-border overflow-hidden"
            onPress={() => {}}
          >
            <View className="flex-row items-center justify-between px-4 py-3 border-b border-border">
              <Text className="font-semibold text-base text-ink">{label ?? 'Select'}</Text>
              <Pressable onPress={() => setOpen(false)} hitSlop={8}>
                <X size={20} color={colors.mutedText} />
              </Pressable>
            </View>
            <FlatList
              data={options}
              keyExtractor={(item, idx) => `${String(item.value)}-${idx}`}
              renderItem={({ item }) => {
                const isSelected = item.value === value;
                return (
                  <Pressable
                    disabled={item.disabled}
                    onPress={() => {
                      onChange(item.value);
                      setOpen(false);
                    }}
                    className={[
                      'flex-row items-center justify-between px-4 py-3.5 border-b border-border/60',
                      isSelected ? 'bg-primary-soft' : 'bg-surface',
                      item.disabled ? 'opacity-40' : '',
                    ].join(' ')}
                  >
                    <Text className={isSelected ? 'font-semibold text-sm text-primary' : 'font-sans text-sm text-ink'}>
                      {item.label}
                    </Text>
                    {isSelected ? <Check size={18} color={colors.primary.DEFAULT} /> : null}
                  </Pressable>
                );
              }}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

export interface DatePickerProps {
  label?: string;
  value: string;
  onChangeText: (isoDate: string) => void;
  placeholder?: string;
  error?: string;
  required?: boolean;
}

/**
 * Cross-platform DatePicker input (YYYY-MM-DD) ready for native picker modal extension in later phases.
 */
export function DatePicker({
  label,
  value,
  onChangeText,
  placeholder = 'YYYY-MM-DD',
  error,
  required,
}: DatePickerProps) {
  return (
    <Input
      label={label}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      error={error}
      required={required}
      keyboardType="numbers-and-punctuation"
      maxLength={10}
      leftIcon={<Calendar size={18} color={colors.mutedText} />}
    />
  );
}
