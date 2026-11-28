'use client';

import * as React from 'react';
import { motion } from 'motion/react';
import { Search, Filter, MoreHorizontal, AlertTriangle, CheckCircle, XCircle, Clock, Download, Edit, Trash2, Filter as FilterIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuCheckboxItem } from '@/components/ui/dropdown-menu';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';

const bugs = [
  { id: 'bug_001', project: 'E-commerce Platform', title: 'Checkout fails on Safari 17+', severity: 'critical', category: 'functional', status: 'open', assignee: 'John D.', created: '2h ago' },
  { id: 'bug_002', project: 'Dashboard App', title: 'Mobile nav overlaps logo on iPhone SE', severity: 'high', category: 'ui', status: 'in_progress', assignee: 'Sarah C.', created: '5h ago' },
  { id: 'bug_003', project: 'Marketing Website', title: 'Footer link contrast ratio too low', severity: 'medium', category: 'accessibility', status: 'open', assignee: null, created: '1d ago' },
  { id: 'bug_004', project: 'API Service', title: 'Rate limit headers missing', severity: 'medium', category: 'security', status: 'fixed', assignee: 'Mike R.', created: '2d ago' },
  { id: 'bug_005', project: 'Mobile App WebView', title: 'Typo in error message', severity: 'low', category: 'ui', status: 'wont_fix', assignee: null, created: '3d ago' },
  { id: 'bug_006', project: 'E-commerce Platform', title: 'Cart total incorrect with discount codes', severity: 'high', category: 'functional', status: 'open', assignee: 'John D.', created: '4d ago' },
  { id: 'bug_007', project: 'Dashboard App', title: 'Chart rendering broken on Firefox', severity: 'high', category: 'compatibility', status: 'in_progress', assignee: 'Sarah C.', created: '5d ago' },
  { id: 'bug_008', project: 'API Service', title: 'Memory leak in WebSocket handler', severity: 'critical', category: 'performance', status: 'open', assignee: 'Mike R.', created: '1w ago' },
];

const severityOptions = ['critical', 'high', 'medium', 'low'];
const statusOptions = ['open', 'in_progress', 'fixed', 'wont_fix', 'duplicate'];
const categoryOptions = ['functional', 'ui', 'accessibility', 'performance', 'security', 'compatibility', 'authentication', 'api', 'regression', 'other'];

export function BugsPage() {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [severityFilter, setSeverityFilter] = React.useState<string[]>([]);
  const [statusFilter, setStatusFilter] = React.useState<string[]>([]);
  const [activeTab, setActiveTab] = React.useState('all');

  const filteredBugs = bugs.filter((bug) => {
    const matchesSearch = bug.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bug.project.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bug.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSeverity = severityFilter.length === 0 || severityFilter.includes(bug.severity);
    const matchesStatus = statusFilter.length === 0 || statusFilter.includes(bug.status);
    const matchesTab = activeTab === 'all' ||
      (activeTab === 'open' && ['open', 'in_progress'].includes(bug.status)) ||
      (activeTab === 'resolved' && ['fixed', 'wont_fix', 'duplicate'].includes(bug.status));
    return matchesSearch && matchesSeverity && matchesStatus && matchesTab;
  });

  const getSeverityBadge = (severity: string) => (
    <Badge
      variant={
        severity === 'critical' ? 'destructive' :
        severity === 'high' ? 'destructive' :
        severity === 'medium' ? 'warning' : 'info'
      }
      size="sm"
    >
      {severity}
    </Badge>
  );

  const getStatusBadge = (status: string) => (
    <Badge
      variant={
        status === 'open' ? 'default' :
        status === 'in_progress' ? 'secondary' :
        status === 'fixed' ? 'success' : 'outline'
      }
      size="sm"
    >
      {status.replace('_', ' ')}
    </Badge>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Bugs</h1>
          <p className="text-muted-foreground mt-1">Track and manage discovered issues</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="all">All Bugs</TabsTrigger>
          <TabsTrigger value="open">Open</TabsTrigger>
          <TabsTrigger value="resolved">Resolved</TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search bugs..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <div className="flex gap-2">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" className="gap-2">
                        <FilterIcon className="h-4 w-4" />
                        Severity
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {severityOptions.map((severity) => (
                        <DropdownMenuCheckboxItem
                          key={severity}
                          checked={severityFilter.includes(severity)}
                          onCheckedChange={(checked) => setSeverityFilter(
                            checked ? [...severityFilter, severity] : severityFilter.filter(s => s !== severity)
                          )}
                        >
                          <Badge
                            variant={
                              severity === 'critical' ? 'destructive' :
                              severity === 'high' ? 'destructive' :
                              severity === 'medium' ? 'warning' : 'info'
                            }
                            className="mr-2"
                          >
                            {severity}
                          </Badge>
                        </DropdownMenuCheckboxItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" className="gap-2">
                        <FilterIcon className="h-4 w-4" />
                        Status
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {statusOptions.map((status) => (
                        <DropdownMenuCheckboxItem
                          key={status}
                          checked={statusFilter.includes(status)}
                          onCheckedChange={(checked) => setStatusFilter(
                            checked ? [...statusFilter, status] : statusFilter.filter(s => s !== status)
                          )}
                        >
                          {status.replace('_', ' ')}
                        </DropdownMenuCheckboxItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {filteredBugs.length === 0 ? (
                <div className="p-12 text-center">
                  <AlertTriangle className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                  <h3 className="text-lg font-medium text-foreground mb-2">No bugs found</h3>
                  <p className="text-muted-foreground">Try adjusting your filters or search query</p>
                </div>
              ) : (
                <div className="rounded-lg border divide-y divide-border">
                  <div className="grid grid-cols-7 gap-4 px-4 py-3 bg-muted/50 text-sm font-medium text-muted-foreground">
                    <div>Bug</div>
                    <div className="hidden sm:block">Project</div>
                    <div>Severity</div>
                    <div>Status</div>
                    <div className="hidden lg:block">Category</div>
                    <div className="hidden lg:block">Assignee</div>
                    <div className="w-10 text-right"></div>
                  </div>
                  {filteredBugs.map((bug, index) => (
                    <motion.div
                      key={bug.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.03 }}
                      className="grid grid-cols-7 gap-4 px-4 py-3 hover:bg-muted/50 transition-colors"
                    >
                      <div className="font-mono text-sm">{bug.id}</div>
                      <div className="hidden sm:block text-sm">{bug.project}</div>
                      <div>{getSeverityBadge(bug.severity)}</div>
                      <div>{getStatusBadge(bug.status)}</div>
                      <div className="hidden lg:block text-sm text-muted-foreground capitalize">{bug.category}</div>
                      <div className="hidden lg:block text-sm text-muted-foreground">{bug.assignee || 'Unassigned'}</div>
                      <div className="flex justify-end">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                              <a href={`/dashboard/bugs/${bug.id}`}>
                                <Edit className="mr-2 h-4 w-4" />
                                View Details
                              </a>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>
                              <CheckCircle className="mr-2 h-4 w-4" />
                              Mark as Fixed
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <XCircle className="mr-2 h-4 w-4" />
                              Mark as Won't Fix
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

        <TabsContent value="open">
          <div className="text-center py-12 text-muted-foreground">
            <p>Open bugs view - showing bugs with status "open" or "in_progress"</p>
          </div>
        </TabsContent>

        <TabsContent value="resolved">
          <div className="text-center py-12 text-muted-foreground">
            <p>Resolved bugs view - showing bugs with status "fixed", "wont_fix", or "duplicate"</p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}