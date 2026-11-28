'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { Zap, BarChart3, Bug, Plus, Building2, Settings, CheckCircle, Clock } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/hooks/use-auth';
import { onboardingService } from '@/services/onboarding.service';
import { WorkspaceResponse, UserTestingPreferencesData } from '@/types/onboarding';

interface DashboardData {
  workspace: WorkspaceResponse | null;
  preferences: UserTestingPreferencesData | null;
  loading: boolean;
}

function DashboardPageContent() {
  const { profile, user } = useAuth();
  const [data, setData] = useState<DashboardData>({
    workspace: null,
    preferences: null,
    loading: true,
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [workspaces, preferences] = await Promise.all([
          onboardingService.listWorkspaces(),
          onboardingService.getPreferences().catch(() => null),
        ]);

        const currentWorkspace = workspaces[0] || null;

        setData({
          workspace: currentWorkspace,
          preferences,
          loading: false,
        });
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
        setData((prev) => ({ ...prev, loading: false }));
      }
    };

    fetchDashboardData();
  }, []);

  if (data.loading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64 mt-2" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-10 w-32" />
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-4" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16" />
                <Skeleton className="h-3 w-32 mt-2" />
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-4 w-40 mt-1" />
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-4 w-40 mt-1" />
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-2">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-24 w-full" />
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {data.workspace ? data.workspace.name : 'Dashboard'}
          </h1>
          <p className="text-muted-foreground">
            Welcome back, {profile?.full_name || user?.email?.split('@')[0] || 'User'}! Here's what's happening with your tests.
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link href="/dashboard/tests/new">
              <Plus className="mr-2 h-4 w-4" />
              New Test
            </Link>
          </Button>
          <Button asChild>
            <Link href="/dashboard/tests/new">
              <Zap className="mr-2 h-4 w-4" />
              Run Test
            </Link>
          </Button>
        </div>
      </div>

      {/* Workspace Info Card */}
      {data.workspace && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <Building2 className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold">{data.workspace.name}</h3>
                <p className="text-sm text-muted-foreground">
                  Workspace: {data.workspace.slug} • {data.workspace.description || 'No description'}
                </p>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href="/dashboard/settings?tab=workspace">
                  <Settings className="mr-2 h-4 w-4" />
                  Manage Workspace
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tests</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">—</div>
            <p className="text-xs text-muted-foreground">No tests yet</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tests Running</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">No active runs</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Bugs Found</CardTitle>
            <Bug className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">Run tests to find bugs</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pass Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">—</div>
            <p className="text-xs text-muted-foreground">No data yet</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Test Runs</CardTitle>
            <CardDescription>Latest test executions and their results</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="text-center py-8 text-muted-foreground">
                <Zap className="h-12 w-12 mx-auto text-muted-foreground/30 mb-4" />
                <p>No test runs yet</p>
                <p className="text-sm">Create your first test to get started</p>
              </div>
              <Link
                href="/dashboard/tests/new"
                className="flex items-center justify-center gap-2 p-4 rounded-lg border text-primary hover:bg-primary/5 transition-colors"
              >
                Create your first test
                <Zap className="h-4 w-4" />
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks to get you started</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2">
              <Link
                href="/dashboard/tests/new"
                className="flex flex-col items-center justify-center gap-3 p-6 rounded-lg border hover:bg-accent transition-colors text-center"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                  <Plus className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="font-medium">Create New Test</p>
                  <p className="text-sm text-muted-foreground">Set up a new test suite</p>
                </div>
              </Link>
              <Link
                href="/dashboard/tests"
                className="flex flex-col items-center justify-center gap-3 p-6 rounded-lg border hover:bg-accent transition-colors text-center"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
                  <Zap className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="font-medium">View Tests</p>
                  <p className="text-sm text-muted-foreground">Browse existing test suites</p>
                </div>
              </Link>
              <Link
                href="/dashboard/reports"
                className="flex flex-col items-center justify-center gap-3 p-6 rounded-lg border hover:bg-accent transition-colors text-center"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/30">
                  <BarChart3 className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="font-medium">View Reports</p>
                  <p className="text-sm text-muted-foreground">Analyze test results</p>
                </div>
              </Link>
              <Link
                href="/dashboard/bugs"
                className="flex flex-col items-center justify-center gap-3 p-6 rounded-lg border hover:bg-accent transition-colors text-center"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-red-100 dark:bg-red-900/30">
                  <Bug className="h-6 w-6 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <p className="font-medium">Bug Reports</p>
                  <p className="text-sm text-muted-foreground">Review detected issues</p>
                </div>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Getting Started</CardTitle>
          <CardDescription>New to BugPilot AI? Here's how to get started</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2 p-4 rounded-lg border">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Zap className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-medium">1. Create a Test</h3>
              <p className="text-sm text-muted-foreground">Define what you want to test - URLs, user flows, or API endpoints</p>
            </div>
            <div className="space-y-2 p-4 rounded-lg border">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
                <BarChart3 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="font-medium">2. Run & Monitor</h3>
              <p className="text-sm text-muted-foreground">Execute tests manually or schedule them to run automatically</p>
            </div>
            <div className="space-y-2 p-4 rounded-lg border">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/30">
                <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <h3 className="font-medium">3. Analyze Results</h3>
              <p className="text-sm text-muted-foreground">Review detailed reports, screenshots, and detected bugs</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* User Preferences Section */}
      {data.preferences && (
        <Card>
          <CardHeader>
            <CardTitle>Your Testing Preferences</CardTitle>
            <CardDescription>Configured during onboarding</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Test Types</p>
                <p className="font-medium">{data.preferences.test_types.join(', ') || 'None selected'}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Browsers</p>
                <p className="font-medium">{data.preferences.browsers.join(', ') || 'None selected'}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Viewports</p>
                <p className="font-medium">{data.preferences.viewports.join(', ') || 'None selected'}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Frequency</p>
                <p className="font-medium">{data.preferences.test_frequency || 'Manual'}</p>
              </div>
            </div>
            <Button asChild variant="outline" className="mt-4">
              <Link href="/dashboard/settings?tab=preferences">
                <Settings className="mr-2 h-4 w-4" />
                Update Preferences
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={
      <div className="space-y-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64 mt-2" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-10 w-32" />
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-4" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16" />
                <Skeleton className="h-3 w-32 mt-2" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    }>
      <DashboardPageContent />
    </Suspense>
  );
}