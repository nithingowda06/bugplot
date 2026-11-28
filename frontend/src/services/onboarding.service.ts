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

const API_BASE = '/api/v1';

async function fetchWithAuth<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    credentials: 'include',
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || `HTTP error ${response.status}`);
  }

  return response.json();
}

export const onboardingService = {
  // =========================================================================
  // Onboarding Status & Progress
  // =========================================================================

  async getStatus(): Promise<OnboardingStatusResponse> {
    return fetchWithAuth<OnboardingStatusResponse>('/onboarding/status');
  },

  async startOnboarding(): Promise<OnboardingProgressData> {
    return fetchWithAuth<OnboardingProgressData>('/onboarding/start', {
      method: 'POST',
    });
  },

  async getProgress(): Promise<OnboardingProgressData> {
    return fetchWithAuth<OnboardingProgressData>('/onboarding/progress');
  },

  async updateProgress(data: Partial<OnboardingProgressData>): Promise<OnboardingProgressData> {
    return fetchWithAuth<OnboardingProgressData>('/onboarding/progress', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  // =========================================================================
  // Onboarding Steps
  // =========================================================================

  async completeStep1(data: Step1PersonalInformationData): Promise<OnboardingProgressData> {
    return fetchWithAuth<OnboardingProgressData>('/onboarding/personal-information', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  async completeStep2(data: Step2OrganizationData): Promise<OnboardingProgressData> {
    return fetchWithAuth<OnboardingProgressData>('/onboarding/organization', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  async completeStep3(data: Step3TestingPreferencesData): Promise<OnboardingProgressData> {
    return fetchWithAuth<OnboardingProgressData>('/onboarding/testing-preferences', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  async completeStep4(data: Step4WebsiteData): Promise<OnboardingProgressData> {
    return fetchWithAuth<OnboardingProgressData>('/onboarding/website', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  async completeOnboarding(data: Step5CompleteData): Promise<{ success: boolean; message: string }> {
    return fetchWithAuth<{ success: boolean; message: string }>('/onboarding/complete', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // =========================================================================
  // User Preferences
  // =========================================================================

  async getPreferences(): Promise<UserTestingPreferencesData> {
    return fetchWithAuth<UserTestingPreferencesData>('/users/me/preferences');
  },

  async updatePreferences(data: Partial<UserTestingPreferencesData>): Promise<UserTestingPreferencesData> {
    return fetchWithAuth<UserTestingPreferencesData>('/users/me/preferences', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  // =========================================================================
  // Workspaces
  // =========================================================================

  async createWorkspace(data: WorkspaceCreateData): Promise<WorkspaceResponse> {
    return fetchWithAuth<WorkspaceResponse>('/workspaces', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async listWorkspaces(): Promise<WorkspaceResponse[]> {
    return fetchWithAuth<WorkspaceResponse[]>('/workspaces');
  },

  async getWorkspace(workspaceId: string): Promise<WorkspaceResponse> {
    return fetchWithAuth<WorkspaceResponse>(`/workspaces/${workspaceId}`);
  },
};