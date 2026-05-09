import type { ReactNode } from 'react';
import { View } from 'react-native';

export function Menubar({ children }: { children?: ReactNode }) {
  return <View>{children}</View>;
}

export function MenubarMenu() {
  return null;
}

export function MenubarTrigger() {
  return null;
}

export function MenubarContent() {
  return null;
}

export function MenubarItem() {
  return null;
}
