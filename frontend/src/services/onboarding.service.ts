'use client';

import {
  OnboardingProgressData,
  OnboardingStatusResponse,
  Step1PersonalInformationData,
  Step2OrganizationData,
  Step3TestingPreferencesData,
  Step4WebsiteData,
  Step5CompleteData,
  UserTestingPreferencesData,
  WorkspaceCreateData,
  WorkspaceResponse,
} from '@/types/onboarding';

import { apiClient } from "./api-client";

export const onboardingService = {
  // =========================================================================
  // Onboarding Status & Progress
  // =========================================================================

  async getStatus(): Promise<OnboardingStatusResponse> {
    return apiClient.get<OnboardingStatusResponse>('/onboarding/status');
  },

  async startOnboarding(): Promise<OnboardingProgressData> {
    return apiClient.post<OnboardingProgressData>('/onboarding/start', {});
  },

  async getProgress(): Promise<OnboardingProgressData> {
    return apiClient.get<OnboardingProgressData>('/onboarding/progress');
  },

  async updateProgress(data: Partial<OnboardingProgressData>): Promise<OnboardingProgressData> {
    return apiClient.patch<OnboardingProgressData>('/onboarding/progress', data);
  },

  // =========================================================================
  // Onboarding Steps
  // =========================================================================

  async completeStep1(data: Step1PersonalInformationData): Promise<OnboardingProgressData> {
    return apiClient.patch<OnboardingProgressData>('/onboarding/personal-information', data);
  },

  async completeStep2(data: Step2OrganizationData): Promise<OnboardingProgressData> {
    return apiClient.patch<OnboardingProgressData>('/onboarding/organization', data);
  },

  async completeStep3(data: Step3TestingPreferencesData): Promise<OnboardingProgressData> {
    return apiClient.patch<OnboardingProgressData>('/onboarding/testing-preferences', data);
  },

  async completeStep4(data: Step4WebsiteData): Promise<OnboardingProgressData> {
    return apiClient.patch<OnboardingProgressData>('/onboarding/website', data);
  },

  async completeOnboarding(data: Step5CompleteData): Promise<{ success: boolean; message: string }> {
    return apiClient.post<{ success: boolean; message: string }>('/onboarding/complete', data);
  },

  // =========================================================================
  // User Preferences
  // =========================================================================

  async getPreferences(): Promise<UserTestingPreferencesData> {
    return apiClient.get<UserTestingPreferencesData>('/users/me/preferences');
  },

  async updatePreferences(data: Partial<UserTestingPreferencesData>): Promise<UserTestingPreferencesData> {
    return apiClient.patch<UserTestingPreferencesData>('/users/me/preferences', data);
  },

  // =========================================================================
  // Workspaces
  // =========================================================================

  async createWorkspace(data: WorkspaceCreateData): Promise<WorkspaceResponse> {
    return apiClient.post<WorkspaceResponse>('/workspaces', data);
  },

  async listWorkspaces(): Promise<WorkspaceResponse[]> {
    return apiClient.get<WorkspaceResponse[]>('/workspaces');
  },

  async getWorkspace(workspaceId: string): Promise<WorkspaceResponse> {
    return apiClient.get<WorkspaceResponse>(`/workspaces/${workspaceId}`);
  },
};