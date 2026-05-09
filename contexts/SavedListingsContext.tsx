import type { ReactNode } from 'react';
import { createContext, useContext } from 'react';

import { useSavedListings } from '@/hooks/useSavedListings';

type SavedListingsContextType = {
  isSaved: (listingId: string) => boolean;
  toggleSave: (listingId: string) => Promise<void>;
  savedIds: Set<string>;
  isBuyer: boolean;
};

const SavedListingsContext = createContext<SavedListingsContextType | null>(null);

export function SavedListingsProvider({ children }: { children: ReactNode }) {
  const { isSaved, toggleSave, savedIds, isBuyer } = useSavedListings();

  return (
    <SavedListingsContext.Provider value={{ isSaved, toggleSave, savedIds, isBuyer }}>
      {children}
    </SavedListingsContext.Provider>
  );
}

export function useSavedListingsContext(): SavedListingsContextType {
  const ctx = useContext(SavedListingsContext);
  if (!ctx) {
    throw new Error('useSavedListingsContext must be used within SavedListingsProvider');
  }
  return ctx;
}
