'use client';

import { useAuth } from '@/providers/auth-provider';

export { useAuth } from '@/providers/auth-provider';

export function useUser() {
  const { user, profile, loading } = useAuth();
  return { user, profile, loading };
}

export function useAuthActions() {
  const {
    signIn,
    signUp,
    signInWithOAuth,
    signOut,
    verifyOtp,
    resendOtp,
    requestPasswordReset,
    updatePassword,
    refreshProfile,
    error,
  } = useAuth();

  return {
    signIn,
    signUp,
    signInWithOAuth,
    signOut,
    verifyOtp,
    resendOtp,
    requestPasswordReset,
    updatePassword,
    refreshProfile,
    error,
  };
}

export function useSession() {
  const { session, loading } = useAuth();
  return { session, loading };
}

export function useRequireAuth() {
  const { user, profile, loading } = useAuth();

  return {
    user,
    profile,
    loading,
    isAuthenticated: !!user && !loading,
    isOnboardingComplete: profile?.onboarding_completed ?? false,
    needsOnboarding: user && profile && !profile.onboarding_completed,
  };
}