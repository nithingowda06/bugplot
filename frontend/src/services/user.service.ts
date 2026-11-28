'use client';

import { apiClient } from './api-client';
import type { UserProfile, UpdateProfileData } from '@/types/user';

export const userService = {
  async getProfile(): Promise<UserProfile> {
    return apiClient.get<UserProfile>('/users/me');
  },

  async updateProfile(data: UpdateProfileData): Promise<UserProfile> {
    return apiClient.patch<UserProfile>('/users/me', data);
  },
};