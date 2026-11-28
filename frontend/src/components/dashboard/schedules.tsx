'use client';

import * as React from 'react';
import { motion } from 'motion/react';
import { Plus, Search, Filter, Clock, Play, Pause, MoreHorizontal, Calendar, Trash2, Edit, ToggleLeft, ToggleRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';

const schedules = [
  { id: 'sched_001', name: 'Daily Regression - E-commerce', project: 'E-commerce Platform', cron: '0 2 * * *', timezone: 'UTC', active: true, lastRun: 'Jan 30, 2:00 AM', nextRun: 'Jan 31, 2:00 AM', browsers: ['chromium', 'firefox'], viewports: ['desktop', 'mobile'] },
  { id: 'sched_002', name: 'Weekly Full Suite - Dashboard', project: 'Dashboard App', cron: '0 3 * * 1', timezone: 'UTC', active: true, lastRun: 'Jan 27, 3:00 AM', nextRun: 'Feb 3, 3:00 AM', browsers: ['chromium', 'firefox', 'webkit'], viewports: ['desktop', 'tablet', 'mobile'] },
  { id: 'sched_003', name: 'Hourly Smoke Tests - API', project: 'API Service', cron: '0 * * * *', timezone: 'UTC', active: false, lastRun: 'Jan 30, 1:00 PM', nextRun: 'Jan 30, 2:00 PM', browsers: ['chromium'], viewports: ['desktop'] },
  { id: 'sched_004', name: 'Monthly Accessibility Audit', project: 'Marketing Website', cron: '0 4 1 * *', timezone: 'UTC', active: true, lastRun: 'Jan 1, 4:00 AM', nextRun: 'Feb 1, 4:00 AM', browsers: ['chromium', 'firefox'], viewports: ['desktop', 'mobile'] },
];

export function SchedulesPage() {
  const [searchQuery, setSearchQuery] = React.useState('');

  const filteredSchedules = schedules.filter((sched) =>
    sched.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    sched.project.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Schedules</h1>
          <p className="text-muted-foreground mt-1">Automate test runs on a recurring basis</p>
        </div>
        <Button variant="premium" asChild>
          <a href="/dashboard/schedules/new">
            <Plus className="h-4 w-4 mr-2" />
            New Schedule
          </a>
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search schedules..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {filteredSchedules.length === 0 ? (
            <div className="p-12 text-center">
              <Calendar className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">No schedules configured</h3>
              <p className="text-muted-foreground mb-4">Create a schedule to automate your test runs</p>
              <Button variant="premium" asChild>
                <a href="/dashboard/schedules/new">Create Schedule</a>
              </Button>
            </div>
          ) : (
            <div className="rounded-lg border divide-y divide-border">
              <div className="grid grid-cols-6 gap-4 px-4 py-3 bg-muted/50 text-sm font-medium text-muted-foreground">
                <div className="col-span-2">Schedule</div>
                <div className="hidden md:block">Project</div>
                <div>Frequency</div>
                <div>Timezone</div>
                <div>Status</div>
                <div className="w-10 text-right"></div>
              </div>
              {filteredSchedules.map((sched, index) => (
                <motion.div
                  key={sched.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03 }}
                  className="grid grid-cols-6 gap-4 px-4 py-3 hover:bg-muted/50 transition-colors"
                >
                  <div className="col-span-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Clock className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{sched.name}</p>
                        <p className="text-xs text-muted-foreground font-mono">{sched.cron}</p>
                      </div>
                    </div>
                  </div>
                  <div className="hidden md:block text-sm">{sched.project}</div>
                  <div className="text-sm">
                    <span className="font-mono text-xs text-muted-foreground">{sched.cron}</span>
                    <p className="text-xs text-muted-foreground mt-0.5">Next: {sched.nextRun}</p>
                  </div>
                  <div className="text-sm text-muted-foreground">{sched.timezone}</div>
                  <div className="flex items-center gap-3">
                    <Switch
                      checked={sched.active}
                      onCheckedChange={() => {}}
                      aria-label={sched.active ? 'Disable schedule' : 'Enable schedule'}
                    />
                    <Badge variant={sched.active ? 'success' : 'outline'} size="sm">
                      {sched.active ? 'Active' : 'Paused'}
                    </Badge>
                  </div>
                  <div className="flex justify-end">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <Play className="mr-2 h-4 w-4" />
                          Run Now
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          {sched.active ? (
                            <>
                              <Pause className="mr-2 h-4 w-4" />
                              Pause
                            </>
                          ) : (
                            <>
                              <Play className="mr-2 h-4 w-4" />
                              Resume
                            </>
                          )}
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

      <div className="grid md:grid-cols-2 gap-6 mt-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Cron Expression Helper
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">Common cron expressions for scheduling:</p>
            <div className="grid gap-2 text-sm">
              {[
                { expr: '0 * * * *', desc: 'Every hour' },
                { expr: '0 2 * * *', desc: 'Daily at 2:00 AM' },
                { expr: '0 3 * * 1', desc: 'Weekly on Monday at 3:00 AM' },
                { expr: '0 4 1 * *', desc: 'Monthly on 1st at 4:00 AM' },
                { expr: '0 5 * * 1-5', desc: 'Weekdays at 5:00 AM' },
                { expr: '*/30 * * * *', desc: 'Every 30 minutes' },
              ].map((item) => (
                <div key={item.expr} className="flex items-center justify-between p-2 rounded bg-muted/50">
                  <code className="font-mono text-sm">{item.expr}</code>
                  <span className="text-muted-foreground">{item.desc}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Quick Schedule Templates
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button variant="outline" className="w-full justify-start gap-3" asChild>
              <a href="/dashboard/schedules/new?template=daily-regression">
                <Play className="h-4 w-4" />
                Daily Regression Suite
              </a>
            </Button>
            <Button variant="outline" className="w-full justify-start gap-3" asChild>
              <a href="/dashboard/schedules/new?template=weekly-full">
                <Play className="h-4 w-4" />
                Weekly Full Test Suite
              </a>
            </Button>
            <Button variant="outline" className="w-full justify-start gap-3" asChild>
              <a href="/dashboard/schedules/new?template=hourly-smoke">
                <Play className="h-4 w-4" />
                Hourly Smoke Tests
              </a>
            </Button>
            <Button variant="outline" className="w-full justify-start gap-3" asChild>
              <a href="/dashboard/schedules/new?template=monthly-audit">
                <Play className="h-4 w-4" />
                Monthly Accessibility Audit
              </a>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}