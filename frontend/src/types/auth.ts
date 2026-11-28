import { User as SupabaseUser, Session as SupabaseSession } from '@supabase/supabase-js';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: 'user' | 'admin' | 'owner' | 'viewer';
  onboarding_completed: boolean;
  account_status: 'active' | 'suspended' | 'banned';
  created_at: string;
  updated_at: string;
  professional_role?: string | null;
  experience_level?: string | null;
  last_login_at: string | null;
}

export interface AuthState {
  user: SupabaseUser | null;
  profile: UserProfile | null;
  session: SupabaseSession | null;
  loading: boolean;
  error: string | null;
}

export interface SignUpData {
  email: string;
  password: string;
  fullName: string;
}

export interface SignInData {
  email: string;
  password: string;
}

export interface ResetPasswordData {
  password: string;
  confirmPassword: string;
}

export interface VerifyOtpData {
  email: string;
  token: string;
}

export interface AuthError {
  code: string;
  message: string;
  status?: number;
}