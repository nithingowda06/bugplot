'use client';

import React from 'react';
import Link from 'next/link';
import { LayoutDashboard, Zap, BarChart3, Bug, Plus, Clock, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/use-auth';

const stats = [
  { name: 'Total Tests', value: '127', change: '+12%', trend: 'up', icon: Zap },
  { name: 'Tests Running', value: '3', change: 'Active', trend: 'neutral', icon: Clock },
  { name: 'Bugs Found', value: '24', change: '-5%', trend: 'down', icon: Bug },
  { name: 'Pass Rate', value: '94.2%', change: '+2.1%', trend: 'up', icon: CheckCircle },
];

const recentTests = [
  { id: 1, name: 'Homepage - Full Regression', status: 'passed', duration: '2m 34s', timestamp: '2 hours ago' },
  { id: 2, name: 'Checkout Flow', status: 'failed', duration: '1m 12s', timestamp: '5 hours ago' },
  { id: 3, name: 'User Dashboard', status: 'passed', duration: '3m 45s', timestamp: '1 day ago' },
  { id: 4, name: 'API Health Check', status: 'running', duration: '45s', timestamp: 'Just now' },
  { id: 5, name: 'Mobile Responsive', status: 'passed', duration: '4m 22s', timestamp: '2 days ago' },
];

const statusConfig = {
  passed: { label: 'Passed', color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400', icon: CheckCircle },
  failed: { label: 'Failed', color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400', icon: XCircle },
  running: { label: 'Running', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400', icon: Clock },
  pending: { label: 'Pending', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400', icon: AlertTriangle },
};

export default function DashboardPage() {
  const { profile, user } = useAuth();

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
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

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.name}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.name}</CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">{stat.change} from last month</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Test Runs</CardTitle>
            <CardDescription>Latest test executions and their results</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentTests.map((test) => {
                const config = statusConfig[test.status as keyof typeof statusConfig];
                const Icon = config.icon;
                return (
                  <Link
                    key={test.id}
                    href={`/dashboard/tests/${test.id}`}
                    className="flex items-center justify-between p-4 rounded-lg border hover:bg-accent transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                        <Zap className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{test.name}</p>
                        <p className="text-sm text-muted-foreground">{test.timestamp}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge className={cn('gap-1', config.color)}>
                        <Icon className="h-3 w-3" />
                        {config.label}
                      </Badge>
                      <span className="text-sm text-muted-foreground font-mono">{test.duration}</span>
                    </div>
                  </Link>
                );
              })}
              <Link
                href="/dashboard/tests"
                className="flex items-center justify-center gap-2 p-4 rounded-lg border text-primary hover:bg-primary/5 transition-colors"
              >
                View all tests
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
                  <p className="font-medium">Run Tests</p>
                  <p className="text-sm text-muted-foreground">Execute existing test suites</p>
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
    </div>
  );
}