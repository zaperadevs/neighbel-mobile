import type { ReactNode } from 'react';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import type { Session, User } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';

import { supabase } from '@/src/integrations/supabase/client';
import { isEmailVerified } from '@/src/lib/email-verification';
import type { UserRole } from '@/src/lib/types';

export type SellerType = 'listing_agent' | 'for_sale_by_owner' | null;

export type AuthProfile = {
  id: string;
  role: UserRole;
  seller_type?: SellerType;
  status?: string;
  email_verified?: boolean;
  full_name?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  [key: string]: unknown;
};

/** Supabase auth user (same as web Connect). */
export type AuthUser = User;

type AuthContextValue = {
  user: User | null;
  session: Session | null;
  profile: AuthProfile | null;
  isLoading: boolean;
  isEmailVerified: boolean;
  isAdmin: boolean;
  signOut: () => Promise<void>;
  signUp: (
    email: string,
    password: string,
    fullName: string,
    role: UserRole,
    sellerType?: SellerType,
    firstName?: string,
    lastName?: string,
  ) => Promise<{ error: Error | null }>;
  signIn: (
    email: string,
    password: string,
  ) => Promise<{ error: Error | null; profile: AuthProfile | null; isAdmin?: boolean }>;
  getRedirectPath: (profileOverride?: AuthProfile | null, isAdminOverride?: boolean) => string;
  refreshUser: () => Promise<void>;
  setSession: (next: { user: User | null; profile: AuthProfile | null; isAdmin?: boolean }) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSessionState] = useState<Session | null>(null);
  const [profile, setProfile] = useState<AuthProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const fetchProfile = async (userId: string): Promise<AuthProfile | null> => {
    const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();

    if (error) {
      console.error('Error fetching profile:', error);
      return null;
    }
    return data as AuthProfile | null;
  };

  const checkAdminStatus = async (userId: string): Promise<boolean> => {
    try {
      const { data, error } = await supabase.rpc('is_admin', { user_id: userId });
      if (error) {
        console.error('Error checking admin status:', error);
        return false;
      }
      return data === true;
    } catch {
      return false;
    }
  };

  const syncEmailVerifiedFromAuth = useCallback(
    (currentSession: Session, profileData: AuthProfile | null) => {
      const isFsboUser =
        profileData?.role === 'seller' && profileData?.seller_type === 'for_sale_by_owner';
      if (isFsboUser) return;

      const authVerified = !!currentSession.user.email_confirmed_at;
      void supabase
        .from('profiles')
        .update({ email_verified: authVerified })
        .eq('id', currentSession.user.id)
        .then(({ error }) => {
          if (error) console.error('email_verified sync error:', error);
        });
    },
    [],
  );

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, currentSession) => {
      setSessionState(currentSession);
      setUser(currentSession?.user ?? null);

      if (currentSession?.user) {
        setTimeout(async () => {
          const profileData = await fetchProfile(currentSession.user.id);
          syncEmailVerifiedFromAuth(currentSession, profileData);
          const adminStatus = await checkAdminStatus(currentSession.user.id);
          setProfile(profileData);
          setIsAdmin(adminStatus);
          setIsLoading(false);
        }, 0);
      } else {
        setProfile(null);
        setIsAdmin(false);
        setIsLoading(false);
      }
    });

    void supabase.auth.getSession().then(async ({ data: { session: existingSession } }) => {
      setSessionState(existingSession);
      setUser(existingSession?.user ?? null);

      if (existingSession?.user) {
        const profileData = await fetchProfile(existingSession.user.id);
        syncEmailVerifiedFromAuth(existingSession, profileData);
        const adminStatus = await checkAdminStatus(existingSession.user.id);
        setProfile(profileData);
        setIsAdmin(adminStatus);
      }
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [syncEmailVerifiedFromAuth]);

  const signUp = useCallback(
    async (
      email: string,
      password: string,
      fullName: string,
      role: UserRole,
      sellerType?: SellerType,
      firstName?: string,
      lastName?: string,
    ): Promise<{ error: Error | null }> => {
      try {
        const isFsboSignup = role === 'seller' && sellerType === 'for_sale_by_owner';

        if (isFsboSignup) {
          const { data: fnData, error: fnError } = await supabase.functions.invoke('auto-confirm-fsbo', {
            body: { email, password, fullName, firstName, lastName },
          });

          if (fnError) {
            console.error('Auto-confirm FSBO failed:', fnError);
            return { error: fnError };
          }

          if (fnData && typeof fnData === 'object' && 'error' in fnData && fnData.error) {
            return { error: new Error(String(fnData.error)) };
          }

          const { error: signInError } = await supabase.auth.signInWithPassword({
            email,
            password,
          });

          if (signInError) {
            console.error('FSBO sign-in after create failed:', signInError);
            return { error: signInError };
          }

          const userId =
            fnData && typeof fnData === 'object' && 'userId' in fnData
              ? String((fnData as { userId?: string }).userId)
              : null;
          if (userId) {
            const profileData = await fetchProfile(userId);
            setProfile(profileData);
          }
        } else {
          const emailRedirectTo = Linking.createURL('/');

          const { data, error: signUpError } = await supabase.auth.signUp({
            email,
            password,
            options: {
              emailRedirectTo,
              data: { full_name: fullName },
            },
          });

          if (signUpError) {
            return { error: signUpError };
          }

          if (data.user) {
            await new Promise((resolve) => setTimeout(resolve, 500));

            const { error: updateError } = await supabase
              .from('profiles')
              .update({
                role,
                seller_type: sellerType ?? null,
                full_name: fullName,
                first_name: firstName ?? null,
                last_name: lastName ?? null,
              })
              .eq('id', data.user.id);

            if (updateError) {
              console.error('Error updating profile:', updateError);
              return { error: updateError };
            }

            const profileData = await fetchProfile(data.user.id);
            setProfile(profileData);
          }
        }

        return { error: null };
      } catch (err) {
        return { error: err as Error };
      }
    },
    [],
  );

  const signIn = useCallback(
    async (
      email: string,
      password: string,
    ): Promise<{ error: Error | null; profile: AuthProfile | null; isAdmin?: boolean }> => {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) {
          return { error, profile: null };
        }

        if (data.user) {
          let profileData = await fetchProfile(data.user.id);

          if (!profileData || !profileData.role) {
            const { error: upsertError } = await supabase.from('profiles').upsert(
              {
                id: data.user.id,
                role: 'buyer',
                seller_type: null,
                full_name: (data.user.user_metadata?.full_name as string | undefined) ?? null,
              },
              { onConflict: 'id' },
            );

            if (!upsertError) {
              profileData = await fetchProfile(data.user.id);
            }
          }

          const adminStatus = await checkAdminStatus(data.user.id);
          setProfile(profileData);
          setIsAdmin(adminStatus);
          return { error: null, profile: profileData, isAdmin: adminStatus };
        }

        return { error: null, profile: null };
      } catch (err) {
        return { error: err as Error, profile: null };
      }
    },
    [],
  );

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSessionState(null);
    setProfile(null);
    setIsAdmin(false);
  }, []);

  const getRedirectPath = useCallback(
    (profileOverride?: AuthProfile | null, isAdminOverride?: boolean): string => {
      const p = profileOverride ?? profile;
      if (!p) return '/login';

      const adminCheck = isAdminOverride ?? isAdmin;
      if (adminCheck) return '/admin/dashboard';

      switch (p.role) {
        case 'buyer':
          return '/discover';
        case 'agent':
          return '/agent/dashboard';
        case 'seller':
          if (p.seller_type === 'for_sale_by_owner') return '/owner/dashboard';
          return '/seller/listings';
        default:
          return '/login';
      }
    },
    [profile, isAdmin],
  );

  const refreshUser = useCallback(async () => {
    const {
      data: { user: refreshedUser },
    } = await supabase.auth.getUser();
    if (refreshedUser) {
      setUser(refreshedUser);
      const profileData = await fetchProfile(refreshedUser.id);
      setProfile(profileData);
      const adminStatus = await checkAdminStatus(refreshedUser.id);
      setIsAdmin(adminStatus);
    }
  }, []);

  const setSession = useCallback(
    (next: { user: User | null; profile: AuthProfile | null; isAdmin?: boolean }) => {
      setUser(next.user);
      setProfile(next.profile);
      if (next.isAdmin !== undefined) setIsAdmin(next.isAdmin);
    },
    [],
  );

  const emailVerified =
    profile?.role === 'seller' && profile?.seller_type === 'for_sale_by_owner'
      ? (profile?.email_verified ?? false)
      : isEmailVerified(user);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      session,
      profile,
      isLoading,
      isEmailVerified: emailVerified,
      isAdmin,
      signOut,
      signUp,
      signIn,
      getRedirectPath,
      refreshUser,
      setSession,
    }),
    [
      user,
      session,
      profile,
      isLoading,
      emailVerified,
      isAdmin,
      signOut,
      signUp,
      signIn,
      getRedirectPath,
      refreshUser,
      setSession,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
