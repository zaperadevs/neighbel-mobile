import type { ReactNode } from 'react';
import { View } from 'react-native';

export function ContextMenu({ children }: { children?: ReactNode }) {
  return <>{children}</>;
}

export function ContextMenuTrigger(_props: { children?: ReactNode }) {
  return null;
}

export function ContextMenuContent(_props: { children?: ReactNode }) {
  return <View />;
}

export function ContextMenuItem(_props: { children?: ReactNode; onSelect?: () => void }) {
  return null;
}
