'use client';

import * as React from 'react';
import { motion } from 'motion/react';
import { Plus, Search, Filter, Play, Download, MoreHorizontal, RotateCcw, Clock, CheckCircle, XCircle, Loader2, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { formatRelativeTime } from '@/lib/utils';

const testRuns = [
  { id: 'tr_001', project: 'E-commerce Platform', status: 'completed', trigger: 'manual', passed: 42, failed: 3, skipped: 2, bugs: 5, duration: '4m 32s', started: '2h ago', completed: '2h ago' },
  { id: 'tr_002', project: 'Marketing Website', status: 'completed', trigger: 'scheduled', passed: 28, failed: 0, skipped: 1, bugs: 0, duration: '2m 15s', started: '5h ago', completed: '5h ago' },
  { id: 'tr_003', project: 'Dashboard App', status: 'running', trigger: 'manual', passed: 15, failed: 1, skipped: 0, bugs: 2, duration: '3m 10s', started: '1m ago', completed: null },
  { id: 'tr_004', project: 'API Service', status: 'failed', trigger: 'webhook', passed: 10, failed: 4, skipped: 1, bugs: 6, duration: '1m 45s', started: '1d ago', completed: '1d ago' },
  { id: 'tr_005', project: 'Mobile App WebView', status: 'completed', trigger: 'manual', passed: 35, failed: 2, skipped: 0, bugs: 3, duration: '5m 20s', started: '2d ago', completed: '2d ago' },
  { id: 'tr_006', project: 'Documentation Site', status: 'completed', trigger: 'scheduled', passed: 12, failed: 0, skipped: 0, bugs: 0, duration: '1m 05s', started: '3d ago', completed: '3d ago' },
  { id: 'tr_007', project: 'E-commerce Platform', status: 'completed', trigger: 'scheduled', passed: 41, failed: 1, skipped: 2, bugs: 2, duration: '4m 18s', started: '1w ago', completed: '1w ago' },
  { id: 'tr_008', project: 'Dashboard App', status: 'cancelled', trigger: 'manual', passed: 5, failed: 0, skipped: 0, bugs: 0, duration: '45s', started: '1w ago', completed: '1w ago' },
];

export function TestRunsPage() {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState('all');

  const filteredRuns = testRuns.filter((run) => {
    const matchesSearch = run.project.toLowerCase().includes(searchQuery.toLowerCase()) ||
      run.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || run.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'running': return <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />;
      case 'failed': return <XCircle className="h-4 w-4 text-red-500" />;
      case 'cancelled': return <AlertTriangle className="h-4 w-4 text-gray-500" />;
      default: return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getTriggerBadge = (trigger: string) => {
    switch (trigger) {
      case 'manual': return <Badge variant="outline" size="sm">Manual</Badge>;
      case 'scheduled': return <Badge variant="secondary" size="sm">Scheduled</Badge>;
      case 'webhook': return <Badge variant="default" size="sm">Webhook</Badge>;
      case 'api': return <Badge variant="outline" size="sm">API</Badge>;
      default: return <Badge variant="outline" size="sm">{trigger}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Test Runs</h1>
          <p className="text-muted-foreground mt-1">View and manage your test executions</p>
        </div>
        <Button variant="premium" asChild>
          <a href="/dashboard/test-runs/new">
            <Plus className="h-4 w-4 mr-2" />
            Run Test
          </a>
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search test runs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="flex h-10 items-center px-3 py-2 text-sm border border-input bg-background rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="all">All Status</option>
                <option value="completed">Completed</option>
                <option value="running">Running</option>
                <option value="failed">Failed</option>
                <option value="cancelled">Cancelled</option>
                <option value="pending">Pending</option>
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {filteredRuns.length === 0 ? (
            <div className="p-12 text-center">
              <Play className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">No test runs found</h3>
              <p className="text-muted-foreground mb-4">Start your first test run to see results here</p>
              <Button variant="premium" asChild>
                <a href="/dashboard/test-runs/new">Run Test</a>
              </Button>
            </div>
          ) : (
            <div className="rounded-lg border divide-y divide-border">
              <div className="grid grid-cols-8 gap-4 px-4 py-3 bg-muted/50 text-sm font-medium text-muted-foreground">
                <div>Test Run</div>
                <div className="hidden sm:block">Project</div>
                <div className="hidden md:block">Trigger</div>
                <div>Status</div>
                <div className="text-center hidden sm:block">Results</div>
                <div className="text-center">Bugs</div>
                <div className="hidden lg:block">Duration</div>
                <div className="w-10 text-right"></div>
              </div>
              {filteredRuns.map((run, index) => (
                <motion.div
                  key={run.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03 }}
                  className="grid grid-cols-8 gap-4 px-4 py-3 hover:bg-muted/50 transition-colors"
                >
                  <div className="font-mono text-sm">{run.id}</div>
                  <div className="hidden sm:block text-sm font-medium">{run.project}</div>
                  <div className="hidden md:block">{getTriggerBadge(run.trigger)}</div>
                  <div>
                    <Badge
                      variant={
                        run.status === 'completed' ? 'success' :
                        run.status === 'running' ? 'default' :
                        run.status === 'failed' ? 'destructive' :
                        run.status === 'cancelled' ? 'outline' : 'secondary'
                      }
                      size="sm"
                      className="flex items-center gap-1"
                    >
                      {getStatusIcon(run.status)}
                      {run.status.charAt(0).toUpperCase() + run.status.slice(1)}
                    </Badge>
                  </div>
                  <div className="text-center hidden sm:block">
                    <div className="flex items-center justify-center gap-4 text-sm">
                      <span className="text-green-600 font-medium">{run.passed}</span>
                      <span className="text-red-600 font-medium">{run.failed}</span>
                      {run.skipped > 0 && <span className="text-gray-500 font-medium">{run.skipped}</span>}
                    </div>
                  </div>
                  <div className="text-center text-sm font-medium text-yellow-600">{run.bugs}</div>
                  <div className="hidden lg:block text-sm text-muted-foreground">{run.duration}</div>
                  <div className="flex justify-end">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <a href={`/dashboard/test-runs/${run.id}`}>
                            <RotateCcw className="mr-2 h-4 w-4" />
                            View Details
                          </a>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <a href={`/dashboard/test-runs/${run.id}/report`}>
                            <Download className="mr-2 h-4 w-4" />
                            Download Report
                          </a>
                        </DropdownMenuItem>
                        {run.status === 'running' && (
                          <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive">
                              <XCircle className="mr-2 h-4 w-4" />
                              Cancel Run
                            </DropdownMenuItem>
                          </>
                        )}
                        {run.status !== 'running' && run.status !== 'pending' && (
                          <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>
                              <RotateCcw className="mr-2 h-4 w-4" />
                              Re-run
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}