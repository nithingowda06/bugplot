'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { authService } from '@/services/auth.service';
import type { AuthState } from '@/types/auth';

interface AuthContextType extends AuthState {
  isAuthenticated: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: Error | null }>;
  signInWithOAuth: (provider: 'google' | 'github') => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  verifyOtp: (email: string, token: string) => Promise<{ error: Error | null }>;
  resendOtp: (email: string) => Promise<{ error: Error | null }>;
  requestPasswordReset: (email: string) => Promise<{ error: Error | null }>;
  updatePassword: (password: string) => Promise<{ error: Error | null }>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    profile: null,
    session: null,
    loading: true,
    error: null,
  });

  const loadProfile = useCallback(async (userId: string) => {
    try {
      const profile = await authService.getProfile(userId);
      setState((prev) => prev.user?.id === userId ? { ...prev, profile, loading: false } : prev);
    } catch (error) {
      console.error('Failed to load profile:', error);
      setState((prev) => prev.user?.id === userId ? { ...prev, profile: null, loading: false } : prev);
    }
  }, []);

  const initializeAuth = useCallback(async () => {
    try {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();

      setState((prev) => ({
        ...prev,
        session,
        user: session?.user ?? null,
        loading: Boolean(session?.user),
      }));
      if (session?.user) await loadProfile(session.user.id);
    } catch (error) {
      console.error('Auth initialization error:', error);
      setState((prev) => ({ ...prev, loading: false }));
    }
  }, [loadProfile]);

  useEffect(() => {
    initializeAuth();

    const supabase = createClient();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setState((prev) => ({
        ...prev,
        session,
        user: session?.user ?? null,
        profile: prev.user?.id === session?.user.id ? prev.profile : null,
        loading: session?.user ? !prev.profile || prev.user?.id !== session.user.id : false,
      }));

      if (session?.user) {
        setTimeout(() => { void loadProfile(session.user.id); }, 0);
      } else {
        setState((prev) => ({ ...prev, profile: null }));
      }
    });

    return () => subscription.unsubscribe();
  }, [initializeAuth, loadProfile]);

  const signIn = async (email: string, password: string) => {
    setState((prev) => ({ ...prev, error: null, loading: true }));
    const { error } = await authService.signIn({ email, password });
    if (error) {
      setState((prev) => ({ ...prev, error: error.message, loading: false }));
      return { error };
    }
    return { error: null };
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    setState((prev) => ({ ...prev, error: null, loading: true }));
    const { data, error } = await authService.signUp({ email, password, fullName });
    if (error) {
      setState((prev) => ({ ...prev, error: error.message, loading: false }));
      return { error };
    }
    if (!data?.session) setState((prev) => ({ ...prev, loading: false }));
    return { error: null };
  };

  const signInWithOAuth = async (provider: 'google' | 'github') => {
    setState((prev) => ({ ...prev, error: null }));
    const { data, error } = await authService.signInWithOAuth(provider);
    if (error) {
      setState((prev) => ({ ...prev, error: error.message }));
      return { error };
    }
    if (data?.url) {
      window.location.href = data.url;
    }
    return { error: null };
  };

  const signOut = async () => {
    setState((prev) => ({ ...prev, loading: true }));
    const { error } = await authService.signOut();
    if (error) {
      setState((prev) => ({ ...prev, error: error.message, loading: false }));
    } else {
      setState({
        user: null,
        profile: null,
        session: null,
        loading: false,
        error: null,
      });
    }
  };

  const verifyOtp = async (email: string, token: string) => {
    setState((prev) => ({ ...prev, error: null, loading: true }));
    const { error } = await authService.verifyOtp({ email, token });
    if (error) {
      setState((prev) => ({ ...prev, error: error.message, loading: false }));
      return { error };
    }
    return { error: null };
  };

  const resendOtp = async (email: string) => {
    setState((prev) => ({ ...prev, error: null }));
    const { error } = await authService.resendOtp(email);
    if (error) {
      setState((prev) => ({ ...prev, error: error.message }));
      return { error };
    }
    return { error: null };
  };

  const requestPasswordReset = async (email: string) => {
    setState((prev) => ({ ...prev, error: null, loading: true }));
    const { error } = await authService.requestPasswordReset(email);
    if (error) {
      setState((prev) => ({ ...prev, error: error.message, loading: false }));
      return { error };
    }
    setState((prev) => ({ ...prev, loading: false }));
    return { error: null };
  };

  const updatePassword = async (password: string) => {
    setState((prev) => ({ ...prev, error: null, loading: true }));
    const { error } = await authService.updatePassword(password);
    if (error) {
      setState((prev) => ({ ...prev, error: error.message, loading: false }));
      return { error };
    }
    setState((prev) => ({ ...prev, loading: false }));
    return { error: null };
  };

  const refreshProfile = async () => {
    if (state.user) {
      await loadProfile(state.user.id);
    }
  };

  const isAuthenticated = !!state.session;

  return (
    <AuthContext.Provider
      value={{
        ...state,
        isAuthenticated,
        signIn,
        signUp,
        signInWithOAuth,
        signOut,
        verifyOtp,
        resendOtp,
        requestPasswordReset,
        updatePassword,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}