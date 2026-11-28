'use client';

import React, { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight, Check, Loader2, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import {
  ONBOARDING_STEPS,
  PROFESSIONAL_ROLES,
  EXPERIENCE_LEVELS,
  TEAM_SIZES,
  ROLES_IN_ORGANIZATION,
  TEST_TYPES,
  BROWSERS,
  VIEWPORTS,
  TEST_FREQUENCIES,
  Step1PersonalInformationData,
  Step2OrganizationData,
  Step3TestingPreferencesData,
  Step4WebsiteData,
  Step5CompleteData,
} from '@/types/onboarding';
import {
  Step1PersonalInformation,
  Step2Organization,
  Step3TestingPreferences,
  Step4Website,
  Step5Complete,
} from './OnboardingSteps';
import { useOnboarding } from '@/hooks/use-onboarding';
import { useAuth, useRequireAuth } from '@/hooks/use-auth';
import { useEffect } from 'react';

const stepComponents = {
  1: Step1PersonalInformation,
  2: Step2Organization,
  3: Step3TestingPreferences,
  4: Step4Website,
  5: Step5Complete,
};

export interface StepProps {
  onNext: (data: unknown) => Promise<void>;
  onBack: () => void;
  isLoading: boolean;
  initialData?: Record<string, unknown>;
  canGoBack: boolean;
  isLastStep: boolean;
}

export function OnboardingWizard() {
  const router = useRouter();
  const { user, profile, loading: authLoading } = useAuth();
  const { isAuthenticated, isOnboardingComplete, needsOnboarding } = useRequireAuth();
  const {
    status,
    loading,
    currentStep,
    completedSteps,
    isOnboardingComplete: hookOnboardingComplete,
    fetchStatus,
    startOnboarding,
    completeStep1,
    completeStep2,
    completeStep3,
    completeStep4,
    completeOnboarding,
    error,
  } = useOnboarding();

  const [localStep, setLocalStep] = useState(1);
  const [stepData, setStepData] = useState<Record<number, Record<string, unknown>>>({});

  // Initialize onboarding
  useEffect(() => {
    if (!authLoading && isAuthenticated && needsOnboarding) {
      fetchStatus();
    } else if (!authLoading && !isAuthenticated) {
      router.push('/login?redirect=/onboarding');
    } else if (!authLoading && isOnboardingComplete) {
      router.push('/dashboard');
    }
  }, [authLoading, isAuthenticated, needsOnboarding, isOnboardingComplete, fetchStatus, router]);

  // Sync local step with server step
  useEffect(() => {
    if (status && !loading) {
      setLocalStep(status.current_step);
      // Initialize step data from progress
      if (status.progress) {
        setStepData({
          1: status.progress.personal_information,
          2: status.progress.organization,
          3: status.progress.testing_preferences,
          4: status.progress.website,
          5: {},
        });
      }
    }
  }, [status, loading]);

  const handleNext = useCallback(async (data: unknown) => {
    setStepData((prev) => ({ ...prev, [localStep]: data as Record<string, unknown> }));

    try {
      switch (localStep) {
        case 1:
          await completeStep1(data as Step1PersonalInformationData);
          break;
        case 2:
          await completeStep2(data as Step2OrganizationData);
          break;
        case 3:
          await completeStep3(data as Step3TestingPreferencesData);
          break;
        case 4:
          await completeStep4(data as Step4WebsiteData);
          break;
        case 5:
          await completeOnboarding(data as Step5CompleteData);
          return; // Will redirect
      }
      setLocalStep((prev) => Math.min(prev + 1, 5));
    } catch {
      // Error handled in hook
    }
  }, [localStep, completeStep1, completeStep2, completeStep3, completeStep4, completeOnboarding]);

  const handleBack = useCallback(() => {
    setLocalStep((prev) => Math.max(prev - 1, 1));
  }, []);

  const canGoNext = localStep < 5;
  const progress = (localStep / 5) * 100;

  if (authLoading || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // Will redirect via useEffect
  }

  if (hookOnboardingComplete || isOnboardingComplete) {
    return null; // Will redirect via useEffect
  }

  const CurrentStepComponent = stepComponents[localStep as keyof typeof stepComponents];
  const isLastStep = localStep === 5;

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-background via-background to-muted/50">
      {/* Progress Sidebar */}
      <aside className="hidden lg:block w-64 border-r bg-background/50 p-6">
        <div className="space-y-6">
          <div>
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
              Progress
            </h2>
            <Progress value={progress} className="h-2 mb-4" />
            <p className="text-sm text-muted-foreground text-center">
              Step {localStep} of 5
            </p>
          </div>

          <nav aria-label="Onboarding steps">
            <ul className="space-y-3" role="list">
              {ONBOARDING_STEPS.map((step) => {
                const isCompleted = completedSteps.includes(step.id);
                const isCurrent = localStep === step.id;
                const isFuture = localStep < step.id;

                return (
                  <li key={step.id}>
                    <button
                      onClick={() => {
                        if (isCompleted || isCurrent) {
                          setLocalStep(step.id);
                        }
                      }}
                      disabled={isFuture}
                      className={cn(
                        'w-full text-left p-3 rounded-lg transition-all flex items-center gap-3',
                        isCurrent
                          ? 'bg-primary text-primary-foreground shadow-lg'
                          : isCompleted
                          ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400'
                          : 'bg-muted/50 hover:bg-muted text-muted-foreground'
                      )}
                      aria-current={isCurrent ? 'step' : undefined}
                    >
                      <div
                        className={cn(
                          'flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium flex-shrink-0',
                          isCurrent
                            ? 'bg-primary-foreground text-primary'
                            : isCompleted
                            ? 'bg-green-500 text-white'
                            : 'bg-muted text-muted-foreground'
                        )}
                      >
                        {isCompleted ? <Check className="h-4 w-4" /> : step.id}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{step.title}</p>
                        <p className="text-xs opacity-75 truncate">{step.description}</p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        {/* Header */}
        <header className="border-b bg-background/95 backdrop-blur p-6 lg:p-8">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                <span className="text-xl font-bold text-primary">{localStep}</span>
              </div>
              <div>
                <h1 className="text-2xl lg:text-3xl font-bold tracking-tight">
                  {ONBOARDING_STEPS[localStep - 1].title}
                </h1>
                <p className="text-muted-foreground mt-1">
                  {ONBOARDING_STEPS[localStep - 1].description}
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Step Content */}
        <div className="flex-1 flex items-start justify-center p-6 lg:p-8 overflow-y-auto">
          <div className="w-full max-w-3xl">
            <Card className="shadow-lg">
              <CardContent className="p-6 lg:p-8">
                <CurrentStepComponent
                  onNext={handleNext}
                  onBack={handleBack}
                  isLoading={loading}
                  initialData={stepData[localStep]}
                  canGoBack={localStep > 1}
                  isLastStep={isLastStep}
                />
              </CardContent>
            </Card>

            {/* Navigation */}
            <div className="flex justify-between mt-6">
              <Button
                variant="outline"
                onClick={handleBack}
                disabled={localStep === 1 || loading}
                className="lg:hidden"
              >
                <ChevronLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
              <div className="hidden lg:flex justify-end w-full">
                <Button
                  variant="outline"
                  onClick={handleBack}
                  disabled={localStep === 1 || loading}
                >
                  <ChevronLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="lg:hidden border-t bg-background/95 backdrop-blur p-4 sticky bottom-0">
          <div className="flex justify-between">
            <Button
              variant="outline"
              onClick={handleBack}
              disabled={localStep === 1 || loading}
              className="flex-1"
            >
              <ChevronLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
            {isLastStep ? (
              <Button onClick={() => handleNext({ confirm: true })} disabled={loading} className="flex-1 ml-2">
                Complete
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button onClick={() => handleNext({})} disabled={loading} className="flex-1 ml-2">
                Next
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}