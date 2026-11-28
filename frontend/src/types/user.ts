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
  last_login_at: string | null;
}

export interface UpdateProfileData {
  full_name?: string | null;
  avatar_url?: string | null;
  professional_role?: string | null;
  experience_level?: string | null;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  request_id?: string;
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
  };
  request_id?: string;
}