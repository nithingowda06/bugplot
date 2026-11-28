'use client';

import * as React from 'react';
import { motion } from 'motion/react';
import {
  FolderKanban,
  PlayCircle,
  Bug,
  FileText,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Info,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { formatNumber, formatRelativeTime } from '@/lib/utils';

const stats = [
  {
    id: 'projects',
    label: 'Active Projects',
    value: '12',
    change: '+2',
    changeType: 'increase',
    icon: FolderKanban,
    color: 'text-blue-500',
    bgColor: 'bg-blue-500/10',
  },
  {
    id: 'testRuns',
    label: 'Test Runs (30d)',
    value: '1,234',
    change: '+12%',
    changeType: 'increase',
    icon: PlayCircle,
    color: 'text-green-500',
    bgColor: 'bg-green-500/10',
  },
  {
    id: 'bugsFound',
    label: 'Bugs Found (30d)',
    value: '89',
    change: '-5',
    changeType: 'decrease',
    icon: Bug,
    color: 'text-red-500',
    bgColor: 'bg-red-500/10',
  },
  {
    id: 'reportsGenerated',
    label: 'Reports Generated',
    value: '45',
    change: '+8',
    changeType: 'increase',
    icon: FileText,
    color: 'text-purple-500',
    bgColor: 'bg-purple-500/10',
  },
];

const recentTestRuns = [
  { id: 'tr_001', project: 'E-commerce Platform', status: 'completed', passed: 42, failed: 3, bugs: 5, duration: '4m 32s', time: '2h ago' },
  { id: 'tr_002', project: 'Marketing Website', status: 'completed', passed: 28, failed: 0, bugs: 0, duration: '2m 15s', time: '5h ago' },
  { id: 'tr_003', project: 'Dashboard App', status: 'running', passed: 15, failed: 1, bugs: 2, duration: '3m 10s', time: '1m ago' },
  { id: 'tr_004', project: 'API Service', status: 'failed', passed: 10, failed: 4, bugs: 6, duration: '1m 45s', time: '1d ago' },
  { id: 'tr_005', project: 'Mobile App WebView', status: 'completed', passed: 35, failed: 2, bugs: 3, duration: '5m 20s', time: '2d ago' },
];

const recentBugs = [
  { id: 'bug_001', project: 'E-commerce Platform', title: 'Checkout fails on Safari 17+', severity: 'critical', status: 'open', time: '2h ago' },
  { id: 'bug_002', project: 'Dashboard App', title: 'Mobile nav overlaps logo on iPhone SE', severity: 'high', status: 'in_progress', time: '5h ago' },
  { id: 'bug_003', project: 'Marketing Website', title: 'Footer link contrast ratio too low', severity: 'medium', status: 'open', time: '1d ago' },
  { id: 'bug_004', project: 'API Service', title: 'Rate limit headers missing', severity: 'medium', status: 'fixed', time: '2d ago' },
  { id: 'bug_005', project: 'Mobile App WebView', title: 'Typo in error message', severity: 'low', status: 'wont_fix', time: '3d ago' },
];

const severityCounts = {
  critical: 3,
  high: 12,
  medium: 34,
  low: 40,
};

export function DashboardOverview() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Overview</h1>
          <p className="text-muted-foreground mt-1">Monitor your testing activity and quality metrics</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <a href="/dashboard/test-runs/new">
              <PlayCircle className="h-4 w-4 mr-2" />
              Run Test
            </a>
          </Button>
          <Button variant="premium" asChild>
            <a href="/dashboard/projects/new">
              <FolderKanban className="h-4 w-4 mr-2" />
              New Project
            </a>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                    <p className="text-3xl font-bold text-foreground mt-1">{stat.value}</p>
                    <div className="flex items-center gap-1 mt-2">
                      <span className={cn(
                        'text-sm font-medium',
                        stat.changeType === 'increase' ? 'text-green-600' : 'text-red-600'
                      )}>
                        {stat.changeType === 'increase' ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                        {stat.change}
                      </span>
                      <span className="text-sm text-muted-foreground">vs last month</span>
                    </div>
                  </div>
                  <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', stat.bgColor)}>
                    <stat.icon className={cn('h-6 w-6', stat.color)} aria-hidden="true" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2 space-y-6"
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <PlayCircle className="h-5 w-5" />
                Recent Test Runs
              </CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <a href="/dashboard/test-runs">View all</a>
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <div className="rounded-lg border divide-y divide-border">
                <div className="grid grid-cols-6 gap-4 px-4 py-3 bg-muted/50 text-sm font-medium text-muted-foreground">
                  <div>Test Run</div>
                  <div className="hidden sm:block">Project</div>
                  <div className="hidden md:block">Status</div>
                  <div className="text-center">Passed</div>
                  <div className="text-center">Failed</div>
                  <div className="text-center">Bugs</div>
                  <div className="text-center">Duration</div>
                  <div className="text-right">Time</div>
                </div>
                {recentTestRuns.map((run, index) => (
                  <div key={run.id} className="grid grid-cols-6 gap-4 px-4 py-3 hover:bg-muted/50 transition-colors">
                    <div className="font-mono text-sm">{run.id}</div>
                    <div className="hidden sm:block text-sm font-medium">{run.project}</div>
                    <div className="hidden md:block">
                      <Badge
                        variant={
                          run.status === 'completed' ? 'success' :
                          run.status === 'running' ? 'default' :
                          run.status === 'failed' ? 'destructive' : 'outline'
                        }
                        size="sm"
                      >
                        {run.status}
                      </Badge>
                    </div>
                    <div className="text-center text-green-600 font-medium">{run.passed}</div>
                    <div className="text-center text-red-600 font-medium">{run.failed}</div>
                    <div className="text-center text-yellow-600 font-medium">{run.bugs}</div>
                    <div className="text-center text-sm text-muted-foreground">{run.duration}</div>
                    <div className="text-right text-sm text-muted-foreground">{run.time}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Bug className="h-5 w-5" />
                Recent Bugs
              </CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <a href="/dashboard/bugs">View all</a>
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <div className="rounded-lg border divide-y divide-border">
                <div className="grid grid-cols-5 gap-4 px-4 py-3 bg-muted/50 text-sm font-medium text-muted-foreground">
                  <div>Bug</div>
                  <div className="hidden sm:block">Project</div>
                  <div>Severity</div>
                  <div>Status</div>
                  <div className="text-right">Time</div>
                </div>
                {recentBugs.map((bug, index) => (
                  <div key={bug.id} className="grid grid-cols-5 gap-4 px-4 py-3 hover:bg-muted/50 transition-colors">
                    <div className="font-mono text-sm">{bug.id}</div>
                    <div className="hidden sm:block text-sm">{bug.project}</div>
                    <div>
                      <Badge
                        variant={
                          bug.severity === 'critical' ? 'destructive' :
                          bug.severity === 'high' ? 'destructive' :
                          bug.severity === 'medium' ? 'warning' : 'info'
                        }
                        size="sm"
                      >
                        {bug.severity}
                      </Badge>
                    </div>
                    <div>
                      <Badge
                        variant={
                          bug.status === 'open' ? 'default' :
                          bug.status === 'in_progress' ? 'secondary' :
                          bug.status === 'fixed' ? 'success' : 'outline'
                        }
                        size="sm"
                      >
                        {bug.status.replace('_', ' ')}
                      </Badge>
                    </div>
                    <div className="text-right text-sm text-muted-foreground">{bug.time}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-6"
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Bug Severity Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { severity: 'critical', count: severityCounts.critical, color: 'text-red-600', bgColor: 'bg-red-500/10', label: 'Critical' },
                { severity: 'high', count: severityCounts.high, color: 'text-orange-600', bgColor: 'bg-orange-500/10', label: 'High' },
                { severity: 'medium', count: severityCounts.medium, color: 'text-yellow-600', bgColor: 'bg-yellow-500/10', label: 'Medium' },
                { severity: 'low', count: severityCounts.low, color: 'text-blue-600', bgColor: 'bg-blue-500/10', label: 'Low' },
              ].map((item) => (
                <div key={item.severity} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={cn('w-2 h-2 rounded-full', item.bgColor.replace('bg-', 'bg-'))} />
                    <span className="font-medium">{item.label}</span>
                    <Badge variant="outline" size="sm">{item.count}</Badge>
                  </div>
                  <div className="flex-1 h-2 bg-muted rounded-full mx-4 overflow-hidden">
                    <div className="h-full bg-red-500 rounded-full" style={{ width: `${(item.count / 89) * 100}%` }} />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="outline" className="w-full justify-start gap-3" asChild>
                <a href="/dashboard/test-runs/new">
                  <PlayCircle className="h-4 w-4" />
                  Run New Test
                </a>
              </Button>
              <Button variant="outline" className="w-full justify-start gap-3" asChild>
                <a href="/dashboard/projects/new">
                  <FolderKanban className="h-4 w-4" />
                  Create Project
                </a>
              </Button>
              <Button variant="outline" className="w-full justify-start gap-3" asChild>
                <a href="/dashboard/schedules/new">
                  <Clock className="h-4 w-4" />
                  Schedule Tests
                </a>
              </Button>
              <Button variant="outline" className="w-full justify-start gap-3" asChild>
                <a href="/dashboard/reports/new">
                  <FileText className="h-4 w-4" />
                  Generate Report
                </a>
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}