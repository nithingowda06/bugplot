'use client';

import * as React from 'react';
import { motion } from 'motion/react';
import { Plus, Search, Filter, MoreHorizontal, Github, Gitlab, Slack, Webhook, BookOpen, GitBranch, CheckCircle, XCircle, AlertTriangle, Settings, Trash2, Edit, PlugZap } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';

const installedIntegrations = [
  { id: 'int_001', name: 'GitHub', type: 'github', status: 'connected', config: { repo: 'company/repo', autoCreateIssues: true }, lastSync: '2h ago' },
  { id: 'int_002', name: 'Slack', type: 'slack', status: 'connected', config: { channel: '#qa-alerts', notifyOnBug: true, notifyOnComplete: true }, lastSync: '5m ago' },
  { id: 'int_003', name: 'Jira', type: 'jira', status: 'connected', config: { project: 'QA', issueType: 'Bug' }, lastSync: '1h ago' },
  { id: 'int_004', name: 'Linear', type: 'linear', status: 'error', config: { team: 'ENG', project: 'BUG' }, lastSync: '3d ago', error: 'Token expired' },
];

const availableIntegrations = [
  { id: 'github', name: 'GitHub', description: 'Create issues, link PRs, sync repositories', icon: Github, category: 'code' },
  { id: 'gitlab', name: 'GitLab', description: 'Merge request integration, issue tracking', icon: Gitlab, category: 'code' },
  { id: 'slack', name: 'Slack', description: 'Real-time notifications in channels', icon: Slack, category: 'communication' },
  { id: 'jira', name: 'Jira', description: 'Bi-directional issue synchronization', icon: BookOpen, category: 'project' },
  { id: 'linear', name: 'Linear', description: 'Issue tracking with modern UX', icon: GitBranch, category: 'project' },
  { id: 'webhook', name: 'Custom Webhook', description: 'Send events to any HTTP endpoint', icon: Webhook, category: 'developer' },
];

export function IntegrationsPage() {
  const [activeTab, setActiveTab] = React.useState('installed');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Integrations</h1>
          <p className="text-muted-foreground mt-1">Connect BugPilot AI with your development tools</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="installed">
            <PlugZap className="h-4 w-4 mr-2" />
            Installed
          </TabsTrigger>
          <TabsTrigger value="available">
            <Plus className="h-4 w-4 mr-2" />
            Browse
          </TabsTrigger>
        </TabsList>

        <TabsContent value="installed">
          {installedIntegrations.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <PlugZap className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">No integrations installed</h3>
                <p className="text-muted-foreground mb-4">Browse available integrations to connect your tools</p>
                <Button variant="outline" onClick={() => setActiveTab('available')}>
                  Browse Integrations
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {installedIntegrations.map((integration, index) => (
                <motion.div
                  key={integration.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card>
                    <CardContent className="p-6">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <div className={cn(
                            'w-12 h-12 rounded-xl flex items-center justify-center',
                            integration.type === 'github' && 'bg-gray-100 dark:bg-gray-800',
                            integration.type === 'slack' && 'bg-green-100',
                            integration.type === 'jira' && 'bg-blue-100',
                            integration.type === 'linear' && 'bg-purple-100',
                          )}>
                            {integration.type === 'github' && <Github className="h-6 w-6 text-gray-700 dark:text-gray-300" />}
                            {integration.type === 'slack' && <Slack className="h-6 w-6 text-green-600" />}
                            {integration.type === 'jira' && <BookOpen className="h-6 w-6 text-blue-600" />}
                            {integration.type === 'linear' && <GitBranch className="h-6 w-6 text-purple-600" />}
                          </div>
                          <div>
                            <div className="flex items-center gap-3">
                              <h3 className="font-semibold text-foreground">{integration.name}</h3>
                              <Badge
                                variant={
                                  integration.status === 'connected' ? 'success' :
                                  integration.status === 'error' ? 'destructive' : 'outline'
                                }
                                size="sm"
                              >
                                {integration.status}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">Last sync: {integration.lastSync}</p>
                            {integration.error && (
                              <p className="text-sm text-red-600 mt-1 flex items-center gap-1">
                                <AlertTriangle className="h-3 w-3" />
                                {integration.error}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 sm:ml-auto">
                          <Switch
                            checked={integration.status === 'connected'}
                            onCheckedChange={() => {}}
                            aria-label={integration.status === 'connected' ? 'Disconnect' : 'Connect'}
                          />
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>
                                <Settings className="mr-2 h-4 w-4" />
                                Configure
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <CheckCircle className="mr-2 h-4 w-4" />
                                Test Connection
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-destructive">
                                <Trash2 className="mr-2 h-4 w-4" />
                                Disconnect
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="available">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {availableIntegrations.map((integration, index) => (
              <motion.div
                key={integration.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="h-full hover:shadow-lg transition-shadow duration-300">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className={cn(
                        'w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0',
                        integration.category === 'code' && 'bg-gray-100 dark:bg-gray-800',
                        integration.category === 'communication' && 'bg-green-100',
                        integration.category === 'project' && 'bg-blue-100',
                        integration.category === 'developer' && 'bg-purple-100',
                      )}>
                        <integration.icon className={cn('h-6 w-6',
                          integration.category === 'code' && 'text-gray-700 dark:text-gray-300',
                          integration.category === 'communication' && 'text-green-600',
                          integration.category === 'project' && 'text-blue-600',
                          integration.category === 'developer' && 'text-purple-600',
                        )} />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-foreground">{integration.name}</h3>
                        <p className="text-sm text-muted-foreground mt-1">{integration.description}</p>
                        <span className="inline-block mt-3 px-2 py-0.5 text-xs rounded bg-muted text-muted-foreground capitalize">{integration.category}</span>
                      </div>
                    </div>
                    <Button className="mt-4 w-full" variant="outline">
                      {integration.id === 'linear' ? 'Reconnect' : 'Install'}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}