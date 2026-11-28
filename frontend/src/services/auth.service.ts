'use client';

import { createClient } from '@/lib/supabase/client';
import type { SignInData, VerifyOtpData, ResetPasswordData, ForgotPasswordData } from '@/lib/validations/auth';
import type { UserProfile } from '@/types/auth';

export interface AuthResult<T = unknown> {
  data: T | null;
  error: Error | null;
}

export interface SignUpPayload {
  email: string;
  password: string;
  fullName: string;
}

export interface AuthUser {
  id: string;
  email?: string;
}

export const authService = {
  async signUp(data: SignUpPayload): Promise<AuthResult<{ user: AuthUser; session: unknown }>> {
    const supabase = createClient();
    const { data: result, error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          full_name: data.fullName,
        },
      },
    });

    if (error) {
      return { data: null, error: new Error(error.message) };
    }

    return { data: { user: result.user!, session: result.session }, error: null };
  },

  async signIn(data: SignInData): Promise<AuthResult<{ user: AuthUser; session: unknown }>> {
    const supabase = createClient();
    const { data: result, error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });

    if (error) {
      return { data: null, error: new Error(error.message) };
    }

    return { data: { user: result.user!, session: result.session }, error: null };
  },

  async signInWithOAuth(provider: 'google' | 'github'): Promise<AuthResult<{ url: string }>> {
    const supabase = createClient();
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      return { data: null, error: new Error(error.message) };
    }

    return { data: { url: data.url! }, error: null };
  },

  async signOut(): Promise<AuthResult<void>> {
    const supabase = createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      return { data: null, error: new Error(error.message) };
    }

    return { data: undefined, error: null };
  },

  async verifyOtp(data: VerifyOtpData): Promise<AuthResult<{ user: AuthUser; session: unknown }>> {
    const supabase = createClient();
    const { data: result, error } = await supabase.auth.verifyOtp({
      email: data.email,
      token: data.token,
      type: 'signup',
    });

    if (error) {
      return { data: null, error: new Error(error.message) };
    }

    return { data: { user: result.user!, session: result.session }, error: null };
  },

  async resendOtp(email: string): Promise<AuthResult<void>> {
    const supabase = createClient();
    const { error } = await supabase.auth.resend({
      email,
      type: 'signup',
    });

    if (error) {
      return { data: null, error: new Error(error.message) };
    }

    return { data: undefined, error: null };
  },

  async requestPasswordReset(email: string, redirectTo?: string): Promise<AuthResult<void>> {
    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: redirectTo || `${window.location.origin}/reset-password`,
    });

    if (error) {
      return { data: null, error: new Error(error.message) };
    }

    return { data: undefined, error: null };
  },

  async updatePassword(password: string): Promise<AuthResult<void>> {
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      return { data: null, error: new Error(error.message) };
    }

    return { data: undefined, error: null };
  },

  async getSession() {
    const supabase = createClient();
    const { data: { session } } = await supabase.auth.getSession();
    return session;
  },

  async getUser() {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    return user;
  },

  async getProfile(userId: string): Promise<UserProfile | null> {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error || !data) {
      return null;
    }

    return data as UserProfile;
  },

  onAuthStateChange(callback: (event: string, session: unknown) => void) {
    const supabase = createClient();
    return supabase.auth.onAuthStateChange(callback);
  },
};