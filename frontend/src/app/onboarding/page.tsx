'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Loader2, Zap, BarChart3, Bug, CheckCircle, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useAuth, useRequireAuth } from '@/hooks/use-auth';

const steps = [
  {
    number: 1,
    title: 'Connect Your Project',
    description: 'Link your repository or provide your website URL to start testing',
    icon: Zap,
    color: 'bg-primary/10 text-primary',
  },
  {
    number: 2,
    title: 'Configure Tests',
    description: 'Define test scenarios, user flows, and what to validate',
    icon: BarChart3,
    color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400',
  },
  {
    number: 3,
    title: 'Run & Analyze',
    description: 'Execute tests and review detailed reports with screenshots',
    icon: Bug,
    color: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400',
  },
  {
    number: 4,
    title: 'Fix & Iterate',
    description: 'Get actionable bug reports and improve your website quality',
    icon: CheckCircle,
    color: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400',
  },
];

export default function OnboardingPage() {
  const router = useRouter();
  const { profile, loading } = useAuth();
  const { isAuthenticated, isOnboardingComplete, needsOnboarding } = useRequireAuth();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push('/login?redirect=/onboarding');
    } else if (!loading && isOnboardingComplete) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, loading, isOnboardingComplete, router]);

  if (loading || !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isOnboardingComplete) {
    return null; // Will redirect via useEffect
  }

  const handleCompleteOnboarding = async () => {
    try {
      const response = await fetch('/api/user/onboarding-complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      if (response.ok) {
        router.push('/dashboard');
        router.refresh();
      }
    } catch (error) {
      console.error('Failed to complete onboarding:', error);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12 bg-gradient-to-br from-background via-background to-muted/50">
      <div className="w-full max-w-3xl">
        <div className="text-center mb-10">
          <svg
            className="h-12 w-12 text-primary mx-auto mb-6"
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <rect width="32" height="32" rx="8" className="fill-current" />
            <path
              d="M8 12h16M8 16h12M8 20h8"
              stroke="white"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
          <h1 className="text-4xl font-bold tracking-tight text-foreground">Welcome to BugPilot AI</h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Let's get you set up in just a few steps. We'll guide you through connecting your project
            and running your first autonomous test.
          </p>
        </div>

        <div className="space-y-6 mb-10">
          {steps.map((step, index) => (
            <Card key={step.number} className="relative overflow-hidden">
              <CardContent className="flex items-start gap-6 p-6">
                <div className="flex-shrink-0">
                  <div className={cn('flex h-14 w-14 items-center justify-center rounded-xl', step.color)}>
                    <step.icon className="h-7 w-7" />
                  </div>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                      {step.number}
                    </span>
                    <h3 className="text-lg font-semibold">{step.title}</h3>
                  </div>
                  <p className="mt-1 text-muted-foreground">{step.description}</p>
                </div>
                {index < steps.length - 1 && (
                  <div className="absolute left-[50px] top-[48px] bottom-0 w-0.5 bg-border" />
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="border-primary">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold">Ready to start testing?</h3>
                <p className="text-sm text-muted-foreground">
                  Complete the onboarding to access your dashboard and create your first test.
                </p>
              </div>
              <Button size="lg" onClick={handleCompleteOnboarding}>
                Get Started
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          By continuing, you agree to our{' '}
          <a href="/terms" className="text-primary hover:underline">Terms of Service</a>{' '}
          and{' '}
          <a href="/privacy" className="text-primary hover:underline">Privacy Policy</a>
        </p>
      </div>
    </div>
  );
}