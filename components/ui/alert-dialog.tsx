import type { ReactNode } from 'react';
import { View, type ViewProps } from 'react-native';

import { Button, type ButtonProps } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export type AlertDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
};

export function AlertDialog({ open, onOpenChange, children }: AlertDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {children}
    </Dialog>
  );
}

export const AlertDialogContent = DialogContent;
export const AlertDialogHeader = DialogHeader;
export const AlertDialogFooter = DialogFooter;
export const AlertDialogTitle = DialogTitle;
export const AlertDialogDescription = DialogDescription;

export function AlertDialogAction({ children, onPress, ...rest }: ButtonProps) {
  return (
    <Button variant="default" onPress={onPress} {...rest}>
      {children}
    </Button>
  );
}

export function AlertDialogCancel({ children, onPress, ...rest }: ButtonProps) {
  return (
    <Button variant="outline" onPress={onPress} {...rest}>
      {children}
    </Button>
  );
}

export function AlertDialogTrigger(_props: { children: ReactNode }) {
  return null;
}

export function AlertDialogPortal({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export function AlertDialogOverlay(_props: ViewProps) {
  return <View />;
}
