import { useRouter } from 'expo-router';
import { Pressable, Text } from 'react-native';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export type AuthWallAction =
  | 'request a tour'
  | 'request a connection'
  | 'send messages'
  | 'manage listings'
  | 'respond to requests'
  | 'view profiles'
  | 'save a listing';

export type AuthWallModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  action: AuthWallAction;
  returnTo?: string;
  returnQuery?: string;
};

export function AuthWallModal({ open, onOpenChange, action, returnTo, returnQuery = '' }: AuthWallModalProps) {
  const router = useRouter();
  const redirectPath = returnTo ? `${returnTo}${returnQuery}` : '/';
  const encodedRedirect = encodeURIComponent(redirectPath);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {action === 'request a tour'
              ? 'Sign in or create an account to request a tour'
              : action === 'view profiles'
                ? 'Sign in or create an account'
                : action === 'save a listing'
                  ? 'Sign in or create an account to save listings'
                  : `Create an account to ${action}`}
          </DialogTitle>
          <DialogDescription>
            {action === 'request a tour'
              ? "To request a tour, you'll need a Neighbel account."
              : action === 'save a listing'
                ? "To save listings and come back to them later, you'll need a Neighbel account."
                : `Browsing listings is free. To ${action}, you'll need a Neighbel account.`}
          </DialogDescription>
        </DialogHeader>

        <DialogFooter style={{ gap: 8 }}>
          <Button
            variant="hero"
            title="Create account"
            onPress={() => {
              onOpenChange(false);
              router.push((`/signup?redirect=${encodedRedirect}` as never));
            }}
          />
          <Button
            variant="outline"
            title="Log in"
            onPress={() => {
              onOpenChange(false);
              router.push((`/login?redirect=${encodedRedirect}` as never));
            }}
          />
          <Pressable onPress={() => onOpenChange(false)}>
            <Text style={{ textAlign: 'center', opacity: 0.75 }}>Not now</Text>
          </Pressable>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
