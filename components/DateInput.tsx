import { forwardRef } from 'react';
import { type TextInput } from 'react-native';

import { Input, type InputProps } from '@/components/ui/input';

const DATE_REGEX = /^(0[1-9]|1[0-2])\/(0[1-9]|[12]\d|3[01])\/\d{4}$/;

export function isValidDateFormat(date: string): boolean {
  if (!date || date.trim() === '') return true;
  return DATE_REGEX.test(date);
}

export function isValidDate(date: string): boolean {
  if (!date || date.trim() === '') return true;
  if (!DATE_REGEX.test(date)) return false;
  const [month, day, year] = date.split('/').map(Number);
  const dateObj = new Date(year, month - 1, day);
  return dateObj.getFullYear() === year && dateObj.getMonth() === month - 1 && dateObj.getDate() === day;
}

export function isDateComplete(date: string): boolean {
  if (!date || date.trim() === '') return true;
  return DATE_REGEX.test(date);
}

export function isYearCurrentOrFuture(date: string): boolean {
  if (!date || !DATE_REGEX.test(date)) return true;
  const year = parseInt(date.split('/')[2], 10);
  return year >= new Date().getFullYear();
}

export function isDateNotInPast(date: string): boolean {
  if (!date || !DATE_REGEX.test(date)) return true;
  const [month, day, year] = date.split('/').map(Number);
  const inputDate = new Date(year, month - 1, day);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return inputDate >= today;
}

export function toISODate(date: string): string {
  if (!date || !DATE_REGEX.test(date)) return '';
  const [month, day, year] = date.split('/');
  return `${year}-${month}-${day}`;
}

export function fromISODate(isoDate: string): string {
  if (!isoDate) return '';
  const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return '';
  return `${match[2]}/${match[3]}/${match[1]}`;
}

function formatDate(digits: string): string {
  const cleaned = digits.replace(/\D/g, '').slice(0, 8);
  if (cleaned.length === 0) return '';
  if (cleaned.length <= 2) return cleaned;
  if (cleaned.length <= 4) return `${cleaned.slice(0, 2)}/${cleaned.slice(2)}`;
  return `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}/${cleaned.slice(4, 8)}`;
}

function extractDigits(formatted: string): string {
  return formatted.replace(/\D/g, '').slice(0, 8);
}

export type DateInputProps = Omit<InputProps, 'onChange' | 'value'> & {
  value: string;
  onChange: (value: string) => void;
  error?: boolean;
};

export const DateInput = forwardRef<TextInput, DateInputProps>(function DateInput(
  { value, onChange, error, onChangeText: _omit, style, ...props },
  ref,
) {
  const handleChange = (text: string) => {
    const digits = extractDigits(text);
    onChange(formatDate(digits));
  };

  return (
    <Input
      ref={ref}
      keyboardType="number-pad"
      placeholder="MM/DD/YYYY"
      value={value}
      onChangeText={handleChange}
      maxLength={10}
      style={[error ? { borderColor: '#D33F3F' } : undefined, style]}
      {...props}
    />
  );
});
