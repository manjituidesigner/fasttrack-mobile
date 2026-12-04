import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Check } from 'lucide-react-native';
import type { SelectOption } from '../../types/common';

export interface CheckboxProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

export function Checkbox({ label, checked, onChange, disabled = false }: CheckboxProps) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled }}
      disabled={disabled}
      onPress={() => onChange(!checked)}
      className={['flex-row items-center gap-3 py-1.5', disabled ? 'opacity-50' : ''].join(' ')}
    >
      <View
        className={[
          'w-5 h-5 rounded-sm border items-center justify-center',
          checked ? 'bg-primary border-primary' : 'bg-surface border-border',
        ].join(' ')}
      >
        {checked ? <Check size={14} color="#FFFFFF" strokeWidth={3} /> : null}
      </View>
      <Text className="font-sans text-[15px] text-ink">{label}</Text>
    </Pressable>
  );
}

export interface RadioGroupProps<T = string> {
  label?: string;
  value: T;
  options: Array<SelectOption<T>>;
  onChange: (value: T) => void;
  horizontal?: boolean;
}

export function RadioGroup<T = string>({
  label,
  value,
  options,
  onChange,
  horizontal = false,
}: RadioGroupProps<T>) {
  return (
    <View className="gap-2">
      {label ? <Text className="font-medium text-sm text-ink">{label}</Text> : null}
      <View className={horizontal ? 'flex-row flex-wrap gap-4' : 'gap-2'}>
        {options.map((opt, idx) => {
          const selected = opt.value === value;
          return (
            <Pressable
              key={`${String(opt.value)}-${idx}`}
              accessibilityRole="radio"
              accessibilityState={{ selected, disabled: opt.disabled }}
              disabled={opt.disabled}
              onPress={() => onChange(opt.value)}
              className={['flex-row items-center gap-2.5 py-1', opt.disabled ? 'opacity-50' : ''].join(' ')}
            >
              <View
                className={[
                  'w-5 h-5 rounded-full border-2 items-center justify-center',
                  selected ? 'border-primary' : 'border-border',
                ].join(' ')}
              >
                {selected ? <View className="w-2.5 h-2.5 rounded-full bg-primary" /> : null}
              </View>
              <Text className="font-sans text-[15px] text-ink">{opt.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
