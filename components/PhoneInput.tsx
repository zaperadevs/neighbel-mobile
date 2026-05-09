import { forwardRef } from 'react';
import { type TextInput } from 'react-native';

import { Input, type InputProps } from '@/components/ui/input';

const PHONE_REGEX = /^\(\d{3}\)\s\d{3}-\d{4}$/;

export function isValidPhone(phone: string): boolean {
  if (!phone || phone.trim() === '') return true;
  return PHONE_REGEX.test(phone);
}

export function isPhoneComplete(phone: string): boolean {
  if (!phone || phone.trim() === '') return true;
  return PHONE_REGEX.test(phone);
}

function formatPhoneNumber(digits: string): string {
  const cleaned = digits.replace(/\D/g, '').slice(0, 10);
  if (cleaned.length === 0) return '';
  if (cleaned.length <= 3) return `(${cleaned}`;
  if (cleaned.length <= 6) return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3)}`;
  return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
}

function extractDigits(formatted: string): string {
  return formatted.replace(/\D/g, '').slice(0, 10);
}

export type PhoneInputProps = Omit<InputProps, 'onChange' | 'value'> & {
  value: string;
  onChange: (value: string) => void;
  error?: boolean;
};

export const PhoneInput = forwardRef<TextInput, PhoneInputProps>(function PhoneInput(
  { value, onChange, error, onChangeText: _omit, style, ...props },
  ref,
) {
  return (
    <Input
      ref={ref}
      keyboardType="phone-pad"
      placeholder="(555) 555-5555"
      value={value}
      onChangeText={(text) => onChange(formatPhoneNumber(extractDigits(text)))}
      maxLength={14}
      style={[error ? { borderColor: '#D33F3F' } : undefined, style]}
      {...props}
    />
  );
});
