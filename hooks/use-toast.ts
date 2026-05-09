import type { ReactElement } from 'react';
import { Alert } from 'react-native';

export type ToastProps = {
  variant?: 'default' | 'destructive';
  title?: string;
  description?: string;
};

export type ToastActionElement = ReactElement;

export function toast(opts: ToastProps) {
  const title = opts.title ?? 'Notice';
  const message = opts.description ?? '';
  if (opts.variant === 'destructive') {
    Alert.alert(title, message);
  } else {
    Alert.alert(title, message);
  }
}

export function useToast() {
  return {
    toast,
    dismiss: (_id?: string) => {},
    toasts: [] as { id: string }[],
  };
}
