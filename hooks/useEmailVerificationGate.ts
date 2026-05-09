import { useState, useCallback } from 'react';

export function useEmailVerificationGate() {
  const [showBanner, setShowBanner] = useState(false);
  const [blockedAction, setBlockedAction] = useState('');

  const checkAndGate = useCallback((isVerified: boolean, actionDescription: string): boolean => {
    if (isVerified) return true;
    setBlockedAction(actionDescription);
    setShowBanner(true);
    return false;
  }, []);

  const dismissBanner = useCallback(() => {
    setShowBanner(false);
    setBlockedAction('');
  }, []);

  return {
    showBanner,
    blockedAction,
    checkAndGate,
    dismissBanner,
  };
}
