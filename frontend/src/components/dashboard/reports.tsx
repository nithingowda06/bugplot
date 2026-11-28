'use client';

import * as React from 'react';
import { motion } from 'motion/react';
import { Plus, Search, Filter, Download, MoreHorizontal, FileText, Calendar, BarChart, TrendingUp, Clock, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';

const reports = [
  { id: 'rpt_001', name: 'Monthly QA Summary - Jan 2025', type: 'summary', project: 'All Projects', format: 'PDF', size: '2.4 MB', created: 'Jan 31, 2025', status: 'ready' },
  { id: 'rpt_002', name: 'Regression Analysis - Dashboard App', type: 'regression', project: 'Dashboard App', format: 'HTML', size: '1.8 MB', created: 'Jan 28, 2025', status: 'ready' },
  { id: 'rpt_003', name: 'Executive Report - Q1 2025', type: 'executive', project: 'All Projects', format: 'PDF', size: '3.1 MB', created: 'Jan 15, 2025', status: 'ready' },
  { id: 'rpt_004', name: 'Detailed Test Results - E-commerce', type: 'detailed', project: 'E-commerce Platform', format: 'PDF', size: '5.2 MB', created: 'Jan 10, 2025', status: 'ready' },
  { id: 'rpt_005', name: 'Accessibility Audit - Marketing Site', type: 'detailed', project: 'Marketing Website', format: 'HTML', size: '1.2 MB', created: 'Jan 5, 2025', status: 'ready' },
  { id: 'rpt_006', name: 'Performance Benchmark - API Service', type: 'detailed', project: 'API Service', format: 'PDF', size: '2.7 MB', created: 'Dec 28, 2024', status: 'ready' },
];

const scheduledReports = [
  { id: 'sched_001', name: 'Weekly QA Digest', frequency: 'Weekly (Mondays)', recipients: ['team@company.com', 'manager@company.com'], lastSent: 'Jan 27, 2025', nextRun: 'Feb 3, 2025', active: true },
  { id: 'sched_002', name: 'Monthly Executive Summary', frequency: 'Monthly (1st)', recipients: ['exec@company.com'], lastSent: 'Jan 1, 2025', nextRun: 'Feb 1, 2025', active: true },
  { id: 'sched_003', name: 'Daily Regression Alerts', frequency: 'Daily (6 AM)', recipients: ['dev@company.com'], lastSent: 'Jan 30, 2025', nextRun: 'Jan 31, 2025', active: true },
];

export function ReportsPage() {
  const [activeTab, setActiveTab] = React.useState('generated');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Reports</h1>
          <p className="text-muted-foreground mt-1">Generate, schedule, and download test reports</p>
        </div>
        <Button variant="premium" asChild>
          <a href="/dashboard/reports/new">
            <Plus className="h-4 w-4 mr-2" />
            Generate Report
          </a>
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="generated">
            <FileText className="h-4 w-4 mr-2" />
            Generated Reports
          </TabsTrigger>
          <TabsTrigger value="scheduled">
            <Calendar className="h-4 w-4 mr-2" />
            Scheduled Reports
          </TabsTrigger>
        </TabsList>

        <TabsContent value="generated">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search reports..."
                    className="pl-10"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {reports.length === 0 ? (
                <div className="p-12 text-center">
                  <FileText className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                  <h3 className="text-lg font-medium text-foreground mb-2">No reports generated yet</h3>
                  <p className="text-muted-foreground mb-4">Generate your first report to see it here</p>
                  <Button variant="premium" asChild>
                    <a href="/dashboard/reports/new">Generate Report</a>
                  </Button>
                </div>
              ) : (
                <div className="rounded-lg border divide-y divide-border">
                  <div className="grid grid-cols-7 gap-4 px-4 py-3 bg-muted/50 text-sm font-medium text-muted-foreground">
                    <div className="col-span-2">Report</div>
                    <div className="hidden sm:block">Type</div>
                    <div className="hidden md:block">Project</div>
                    <div className="text-center">Format</div>
                    <div className="text-center">Size</div>
                    <div>Created</div>
                    <div className="w-10 text-right"></div>
                  </div>
                  {reports.map((report, index) => (
                    <motion.div
                      key={report.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.03 }}
                      className="grid grid-cols-7 gap-4 px-4 py-3 hover:bg-muted/50 transition-colors"
                    >
                      <div className="col-span-2">
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            'w-10 h-10 rounded-lg flex items-center justify-center',
                            report.format === 'PDF' ? 'bg-red-100' : 'bg-blue-100'
                          )}>
                            <FileText className={cn('h-5 w-5', report.format === 'PDF' ? 'text-red-600' : 'text-blue-600')} />
                          </div>
                          <div>
                            <p className="font-medium text-foreground">{report.name}</p>
                            <p className="text-xs text-muted-foreground">{report.id}</p>
                          </div>
                        </div>
                      </div>
                      <div className="hidden sm:block">
                        <Badge variant="outline" size="sm">{report.type}</Badge>
                      </div>
                      <div className="hidden md:block text-sm">{report.project}</div>
                      <div className="text-center text-sm font-medium capitalize">{report.format}</div>
                      <div className="text-center text-sm text-muted-foreground">{report.size}</div>
                      <div className="text-sm text-muted-foreground">{report.created}</div>
                      <div className="flex justify-end">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>
                              <Download className="mr-2 h-4 w-4" />
                              Download
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <BarChart className="mr-2 h-4 w-4" />
                              View Online
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive">
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="scheduled">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Scheduled Reports
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {scheduledReports.map((sched, index) => (
                <motion.div
                  key={sched.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 rounded-lg border"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                      <FileText className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-medium text-foreground">{sched.name}</h4>
                      <p className="text-sm text-muted-foreground">{sched.frequency}</p>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      <span>Last: {sched.lastSent}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4" />
                      <span>Next: {sched.nextRun}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={sched.active ? 'success' : 'outline'} size="sm">
                        {sched.active ? 'Active' : 'Paused'}
                      </Badge>
                    </div>
                    <Button variant="ghost" size="sm" className="sm:ml-auto">
                      Edit
                    </Button>
                  </div>
                </motion.div>
              ))}
              <Button variant="outline" asChild className="w-full sm:w-auto">
                <a href="/dashboard/reports/schedule">
                  <Plus className="h-4 w-4 mr-2" />
                  Schedule New Report
                </a>
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}