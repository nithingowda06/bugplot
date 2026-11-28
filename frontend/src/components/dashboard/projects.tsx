'use client';

import * as React from 'react';
import { motion } from 'motion/react';
import { Plus, Search, Filter, MoreHorizontal, Edit, Trash2, Play, Settings, FolderKanban } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { formatRelativeTime } from '@/lib/utils';

const projects = [
  { id: 'proj_001', name: 'E-commerce Platform', url: 'https://shop.example.com', status: 'active', tests: 45, bugs: 12, lastRun: '2h ago', icon: '🛒' },
  { id: 'proj_002', name: 'Marketing Website', url: 'https://example.com', status: 'active', tests: 28, bugs: 0, lastRun: '5h ago', icon: '🌐' },
  { id: 'proj_003', name: 'Dashboard App', url: 'https://app.example.com', status: 'active', tests: 67, bugs: 8, lastRun: '1m ago', icon: '📊' },
  { id: 'proj_004', name: 'API Service', url: 'https://api.example.com', status: 'paused', tests: 23, bugs: 15, lastRun: '1d ago', icon: '⚙️' },
  { id: 'proj_005', name: 'Mobile App WebView', url: 'https://mobile.example.com', status: 'active', tests: 34, bugs: 5, lastRun: '2d ago', icon: '📱' },
  { id: 'proj_006', name: 'Documentation Site', url: 'https://docs.example.com', status: 'archived', tests: 12, bugs: 2, lastRun: '1w ago', icon: '📚' },
];

export function ProjectsPage() {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState('all');

  const filteredProjects = projects.filter((project) => {
    const matchesSearch = project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.url.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || project.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Projects</h1>
          <p className="text-muted-foreground mt-1">Manage your testing projects and configurations</p>
        </div>
        <Button variant="premium" asChild>
          <a href="/dashboard/projects/new">
            <Plus className="h-4 w-4 mr-2" />
            New Project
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
                  placeholder="Search projects..."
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
                <option value="active">Active</option>
                <option value="paused">Paused</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {filteredProjects.length === 0 ? (
            <div className="p-12 text-center">
              <FolderKanban className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">No projects found</h3>
              <p className="text-muted-foreground mb-4">Get started by creating your first project</p>
              <Button variant="premium" asChild>
                <a href="/dashboard/projects/new">Create Project</a>
              </Button>
            </div>
          ) : (
            <div className="rounded-lg border divide-y divide-border">
              <div className="grid grid-cols-7 gap-4 px-4 py-3 bg-muted/50 text-sm font-medium text-muted-foreground">
                <div className="col-span-2">Project</div>
                <div className="hidden md:block">URL</div>
                <div>Status</div>
                <div className="text-center">Tests</div>
                <div className="text-center">Bugs</div>
                <div className="hidden lg:block">Last Run</div>
                <div className="w-10 text-right"></div>
              </div>
              {filteredProjects.map((project, index) => (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03 }}
                  className="grid grid-cols-7 gap-4 px-4 py-3 hover:bg-muted/50 transition-colors"
                >
                  <div className="col-span-2">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{project.icon}</span>
                      <div>
                        <p className="font-medium text-foreground">{project.name}</p>
                        <p className="text-xs text-muted-foreground font-mono">{project.id}</p>
                      </div>
                    </div>
                  </div>
                  <div className="hidden md:block text-sm text-muted-foreground truncate max-w-xs">{project.url}</div>
                  <div>
                    <Badge
                      variant={
                        project.status === 'active' ? 'success' :
                        project.status === 'paused' ? 'warning' : 'outline'
                      }
                      size="sm"
                    >
                      {project.status}
                    </Badge>
                  </div>
                  <div className="text-center text-sm font-medium">{project.tests}</div>
                  <div className="text-center text-sm font-medium text-yellow-600">{project.bugs}</div>
                  <div className="hidden lg:block text-sm text-muted-foreground">{project.lastRun}</div>
                  <div className="flex justify-end">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <a href={`/dashboard/projects/${project.id}`}>
                            <Settings className="mr-2 h-4 w-4" />
                            View Details
                          </a>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <a href={`/dashboard/test-runs/new?project=${project.id}`}>
                            <Play className="mr-2 h-4 w-4" />
                            Run Test
                          </a>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <a href={`/dashboard/projects/${project.id}/settings`}>
                            <Settings className="mr-2 h-4 w-4" />
                            Settings
                          </a>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive">
                          <Trash2 className="mr-2 h-4 w-4" />
                          Archive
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
    </div>
  );
}