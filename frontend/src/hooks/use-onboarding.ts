'use client';

import { useState, useCallback } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { onboardingService } from '@/services/onboarding.service';
import {
  OnboardingStatusResponse,
  OnboardingProgressData,
  Step1PersonalInformationData,
  Step2OrganizationData,
  Step3TestingPreferencesData,
  Step4WebsiteData,
  Step5CompleteData,
  UserTestingPreferencesData,
} from '@/types/onboarding';
import { toast } from 'sonner';

interface UseOnboardingReturn {
  // State
  status: OnboardingStatusResponse | null;
  progress: OnboardingProgressData | null;
  loading: boolean;
  error: string | null;
  currentStep: number;
  completedSteps: number[];
  isOnboardingComplete: boolean;

  // Actions
  fetchStatus: () => Promise<void>;
  startOnboarding: () => Promise<void>;
  completeStep1: (data: Step1PersonalInformationData) => Promise<void>;
  completeStep2: (data: Step2OrganizationData) => Promise<void>;
  completeStep3: (data: Step3TestingPreferencesData) => Promise<void>;
  completeStep4: (data: Step4WebsiteData) => Promise<void>;
  completeOnboarding: (data: Step5CompleteData) => Promise<void>;
  updateProgress: (data: Partial<OnboardingProgressData>) => Promise<void>;
  clearError: () => void;
}

export function useOnboarding(): UseOnboardingReturn {
  const { refreshProfile } = useAuth();
  const router = useRouter();
  const [status, setStatus] = useState<OnboardingStatusResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => setError(null), []);

  const fetchStatus = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await onboardingService.getStatus();
      setStatus(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch onboarding status';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  const startOnboarding = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const progress = await onboardingService.startOnboarding();
      setStatus((prev) => prev ? { ...prev, progress, current_step: 1, completed_steps: [] } : null);
      toast.success('Onboarding started');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to start onboarding';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  const completeStep1 = useCallback(async (data: Step1PersonalInformationData) => {
    setLoading(true);
    setError(null);
    try {
      const progress = await onboardingService.completeStep1(data);
      setStatus((prev) => prev ? { ...prev, progress, current_step: progress.current_step, completed_steps: progress.completed_steps } : null);
      toast.success('Personal information saved');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save personal information';
      setError(message);
      toast.error(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const completeStep2 = useCallback(async (data: Step2OrganizationData) => {
    setLoading(true);
    setError(null);
    try {
      const progress = await onboardingService.completeStep2(data);
      setStatus((prev) => prev ? { ...prev, progress, current_step: progress.current_step, completed_steps: progress.completed_steps } : null);
      toast.success('Organization information saved');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save organization information';
      setError(message);
      toast.error(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const completeStep3 = useCallback(async (data: Step3TestingPreferencesData) => {
    setLoading(true);
    setError(null);
    try {
      const progress = await onboardingService.completeStep3(data);
      setStatus((prev) => prev ? { ...prev, progress, current_step: progress.current_step, completed_steps: progress.completed_steps } : null);
      toast.success('Testing preferences saved');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save testing preferences';
      setError(message);
      toast.error(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const completeStep4 = useCallback(async (data: Step4WebsiteData) => {
    setLoading(true);
    setError(null);
    try {
      const progress = await onboardingService.completeStep4(data);
      setStatus((prev) => prev ? { ...prev, progress, current_step: progress.current_step, completed_steps: progress.completed_steps } : null);
      toast.success('Website information saved');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save website information';
      setError(message);
      toast.error(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const completeOnboarding = useCallback(async (data: Step5CompleteData) => {
    setLoading(true);
    setError(null);
    try {
      await onboardingService.completeOnboarding(data);
      await refreshProfile();
      toast.success('Onboarding completed!');
      router.push('/dashboard');
      router.refresh();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to complete onboarding';
      setError(message);
      toast.error(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [router, refreshProfile]);

  const updateProgress = useCallback(async (data: Partial<OnboardingProgressData>) => {
    setLoading(true);
    setError(null);
    try {
      const progress = await onboardingService.updateProgress(data);
      setStatus((prev) => prev ? { ...prev, progress, current_step: progress.current_step, completed_steps: progress.completed_steps } : null);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update progress';
      setError(message);
      toast.error(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Computed values
  const progress = status?.progress ?? null;
  const currentStep = status?.current_step ?? 1;
  const completedSteps = status?.completed_steps ?? [];
  const isOnboardingComplete = status?.onboarding_completed ?? false;

  return {
    status,
    progress,
    loading,
    error,
    currentStep,
    completedSteps,
    isOnboardingComplete,
    fetchStatus,
    startOnboarding,
    completeStep1,
    completeStep2,
    completeStep3,
    completeStep4,
    completeOnboarding,
    updateProgress,
    clearError,
  };
}


// =============================================================================
// User Preferences Hook
// =============================================================================

interface UseUserPreferencesReturn {
  preferences: UserTestingPreferencesData | null;
  loading: boolean;
  error: string | null;
  fetchPreferences: () => Promise<void>;
  updatePreferences: (data: Partial<UserTestingPreferencesData>) => Promise<void>;
  clearError: () => void;
}

export function useUserPreferences(): UseUserPreferencesReturn {
  const [preferences, setPreferences] = useState<UserTestingPreferencesData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => setError(null), []);

  const fetchPreferences = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await onboardingService.getPreferences();
      setPreferences(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch preferences';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  const updatePreferences = useCallback(async (data: Partial<UserTestingPreferencesData>) => {
    setLoading(true);
    setError(null);
    try {
      const updated = await onboardingService.updatePreferences(data);
      setPreferences(updated);
      toast.success('Preferences updated');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update preferences';
      setError(message);
      toast.error(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    preferences,
    loading,
    error,
    fetchPreferences,
    updatePreferences,
    clearError,
  };
}