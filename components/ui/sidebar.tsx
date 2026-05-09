import type { ReactNode } from 'react';
import { createContext, useContext, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View, type ViewProps } from 'react-native';

import { Input, type InputProps } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';

type SidebarContextValue = {
  open: boolean;
  setOpen: (v: boolean) => void;
  toggleSidebar: () => void;
};

const SidebarContext = createContext<SidebarContextValue | null>(null);

export function useSidebar() {
  const c = useContext(SidebarContext);
  if (!c) {
    return {
      open: false,
      setOpen: () => {},
      toggleSidebar: () => {},
      isMobile: true,
      state: 'expanded' as const,
      openMobile: false,
      setOpenMobile: () => {},
    };
  }
  return {
    ...c,
    isMobile: true,
    state: 'expanded' as const,
    openMobile: c.open,
    setOpenMobile: c.setOpen,
  };
}

export function SidebarProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const toggleSidebar = () => setOpen((o) => !o);
  const v = useMemo(() => ({ open, setOpen, toggleSidebar }), [open]);
  return <SidebarContext.Provider value={v}>{children}</SidebarContext.Provider>;
}

export function Sidebar(p: ViewProps & { children?: ReactNode }) {
  return <View {...p} />;
}

export function SidebarTrigger({ children }: { children?: ReactNode }) {
  const { toggleSidebar } = useSidebar();
  return <Pressable onPress={toggleSidebar}>{children}</Pressable>;
}

export const SidebarInset = View;
export const SidebarHeader = View;
export const SidebarFooter = View;
export const SidebarContent = View;
export const SidebarGroup = View;
export const SidebarGroupLabel = View;
export const SidebarGroupAction = View;
export const SidebarGroupContent = View;
export const SidebarMenu = View;
export const SidebarMenuItem = View;
export const SidebarMenuAction = View;
export const SidebarMenuBadge = View;
export const SidebarMenuSub = View;
export const SidebarMenuSubItem = View;
export const SidebarRail = View;

export function SidebarInput(props: InputProps) {
  return <Input {...props} />;
}

export function SidebarSeparator(props: ViewProps) {
  return <Separator orientation="horizontal" {...props} />;
}

export function SidebarMenuButton({ children }: { children?: ReactNode }) {
  return <Pressable style={styles.menuBtn}>{children}</Pressable>;
}

export function SidebarMenuSkeleton() {
  return <Skeleton style={{ height: 36, marginVertical: 4 }} />;
}

export function SidebarMenuSubButton({ children }: { children?: ReactNode }) {
  return <Pressable style={styles.menuBtn}>{children}</Pressable>;
}

const styles = StyleSheet.create({
  menuBtn: {
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
});
