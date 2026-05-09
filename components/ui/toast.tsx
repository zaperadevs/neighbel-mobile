import type { ReactNode } from 'react';
import type { ViewProps } from 'react-native';

import type { ToastActionElement, ToastProps } from '@/hooks/use-toast';

export type { ToastProps, ToastActionElement };

/** RN: toasts use `Alert` via `useToast`; this file supplies compatible types and no-op UI. */
export function ToastProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export function ToastViewport(_props: ViewProps) {
  return null;
}

export function Toast(_props: ViewProps & ToastProps) {
  return null;
}

export function ToastTitle(_props: { children?: ReactNode }) {
  return null;
}

export function ToastDescription(_props: { children?: ReactNode }) {
  return null;
}

export function ToastClose(_props: { children?: ReactNode }) {
  return null;
}
