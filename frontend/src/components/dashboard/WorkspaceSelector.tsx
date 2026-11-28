'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { ChevronDown, Plus, Building2, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuLabel } from '@/components/ui/dropdown-menu';
import { onboardingService } from '@/services/onboarding.service';
import { WorkspaceResponse } from '@/types/onboarding';
import { toast } from 'sonner';

interface WorkspaceSelectorProps {
  currentWorkspaceId?: string;
  onWorkspaceChange?: (workspaceId: string) => void;
}

export function WorkspaceSelector({ currentWorkspaceId, onWorkspaceChange }: WorkspaceSelectorProps) {
  const router = useRouter();
  const [workspaces, setWorkspaces] = useState<WorkspaceResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState('');

  const fetchWorkspaces = useCallback(async () => {
    try {
      const data = await onboardingService.listWorkspaces();
      setWorkspaces(data);
    } catch (_error) {
      console.error('Failed to fetch workspaces:', _error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWorkspaces();
  }, [fetchWorkspaces]);

  const handleCreateWorkspace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWorkspaceName.trim()) return;

    setCreating(true);
    try {
      const slug = newWorkspaceName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 100);

      const workspace = await onboardingService.createWorkspace({
        name: newWorkspaceName,
        slug,
      });

      setWorkspaces((prev) => [...prev, workspace]);
      setNewWorkspaceName('');
      toast.success('Workspace created');

      if (onWorkspaceChange) {
        onWorkspaceChange(workspace.id);
      }
    } catch {
      toast.error('Failed to create workspace');
    } finally {
      setCreating(false);
    }
  };

  const handleSwitchWorkspace = (workspaceId: string) => {
    if (onWorkspaceChange) {
      onWorkspaceChange(workspaceId);
    }
    // Could also navigate to workspace-specific dashboard
    router.push(`/dashboard?workspace=${workspaceId}`);
    router.refresh();
  };

  const currentWorkspace = workspaces.find((w) => w.id === currentWorkspaceId) || workspaces[0];

  if (loading) {
    return (
      <Button variant="ghost" className="h-9 w-9" disabled>
        <Loader2 className="h-4 w-4 animate-spin" />
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-9 w-auto rounded-md px-3 gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
            <Building2 className="h-4 w-4 text-primary" />
          </div>
          <span className="truncate max-w-[200px] font-medium">
            {currentWorkspace?.name || 'No Workspace'}
          </span>
          <ChevronDown className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuLabel className="font-normal">Workspaces</DropdownMenuLabel>
        <DropdownMenuSeparator />

        {workspaces.map((workspace) => (
          <DropdownMenuItem
            key={workspace.id}
            onClick={() => handleSwitchWorkspace(workspace.id)}
            className={cn(
              'flex items-center gap-2',
              workspace.id === currentWorkspaceId && 'bg-accent text-accent-foreground'
            )}
            data-active={workspace.id === currentWorkspaceId}
          >
            <div className="flex h-6 w-6 items-center justify-center rounded bg-primary/10">
              <Building2 className="h-3 w-3 text-primary" />
            </div>
            <div className="flex-1 truncate">
              <p className="font-medium">{workspace.name}</p>
              <p className="text-xs text-muted-foreground">{workspace.slug}</p>
            </div>
            {workspace.id === currentWorkspaceId && (
              <ChevronDown className="h-4 w-4 text-primary" />
            )}
          </DropdownMenuItem>
        ))}

        {workspaces.length === 0 && (
          <DropdownMenuItem className="text-center text-muted-foreground py-4">
            No workspaces yet
          </DropdownMenuItem>
        )}

        <DropdownMenuSeparator />

        <DropdownMenuItem className="p-0">
          <form onSubmit={handleCreateWorkspace} className="p-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={newWorkspaceName}
                onChange={(e) => setNewWorkspaceName(e.target.value)}
                placeholder="New workspace name"
                className="flex-1 px-3 py-2 text-sm border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                disabled={creating}
              />
              <Button type="submit" size="sm" disabled={creating || !newWorkspaceName.trim()}>
                {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              </Button>
            </div>
          </form>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}