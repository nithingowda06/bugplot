'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  QueryClient,
  QueryClientProvider,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import { useTheme } from '@/providers/theme-provider';
import { apiClient } from '@/services/api-client';

export interface TestingDefaults {
  test_types: string[];
  browsers: string[];
  viewports: string[];
}

export interface Workspace {
  id: string;
  name: string;
  description: string | null;
  avatar_url: string | null;
  workspace_type: string | null;
  company_name: string | null;
  industry: string | null;
  team_size: string | null;
  timezone: string;
  status: 'active' | 'archived';
  role: 'owner' | 'admin' | 'member' | 'viewer';
  permissions: string[];
  default_testing_preferences: Partial<TestingDefaults>;
}

export interface Preferences {
  active_workspace_id: string | null;
  default_workspace_id: string | null;
  theme: 'system' | 'light' | 'dark';
  timezone: string;
  sidebar_collapsed: boolean;
  getting_started_dismissed: boolean;
  notification_preferences: { workspace_updates: boolean; onboarding_updates: boolean };
}

export interface PageData<T> {
  items: T[];
  page: number;
  has_more: boolean;
}

export const workspacePath = (id: string) => `/dashboard/workspaces/${id}`;
export const workspaceEndpoint = (id: string) => `/workspaces/${id}`;

export function useUiPreferences() {
  return useQuery({
    queryKey: ['ui-preferences'],
    queryFn: () => apiClient.get<Preferences>('/users/me/ui-preferences'),
    refetchInterval: 60_000,
  });
}

export function useSavePreferences() {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Omit<Preferences, 'active_workspace_id'>>) =>
      apiClient.patch<Preferences>('/users/me/ui-preferences', data),
    onSuccess: (data) => {
      cache.setQueryData(['ui-preferences'], data);
    },
  });
}

async function fetchWorkspaces({ signal }: { signal: AbortSignal }) {
  const all: Workspace[] = [];
  for (let page = 1; page <= 1000; page++) {
    const batch = await apiClient.get<Workspace[]>(`/workspaces?page=${page}&limit=50`, signal);
    all.push(...batch);
    if (batch.length < 50) break;
  }
  return all;
}

type WorkspaceContext = ReturnType<typeof useWorkspaceState>;
const Context = createContext<WorkspaceContext | null>(null);

function useWorkspaceState() {
  const cache = useQueryClient();
  const preferences = useUiPreferences();
  const { setTheme } = useTheme();
  const available = useQuery({
    queryKey: ['workspaces', 'active'],
    queryFn: fetchWorkspaces,
    refetchInterval: 60_000,
  });
  const switching = useMutation({
    mutationFn: (id: string) => apiClient.post<Workspace>(`${workspaceEndpoint(id)}/switch`, {}),
    onSuccess: async (workspace) => {
      await cache.cancelQueries({ queryKey: ['workspace'] });
      cache.removeQueries({ queryKey: ['workspace'], type: 'inactive' });
      cache.setQueryData<Preferences>(
        ['ui-preferences'],
        (previous) => previous && { ...previous, active_workspace_id: workspace.id }
      );
      await cache.invalidateQueries({ queryKey: ['workspace'] });
      await cache.invalidateQueries({ queryKey: ['ui-preferences'] });
    },
  });
  const theme = preferences.data?.theme;
  useEffect(() => {
    if (theme) setTheme(theme);
  }, [theme, setTheme]);
  const workspaces = available.data ?? [];
  const active = workspaces.find((item) => item.id === preferences.data?.active_workspace_id);
  const activeWorkspace =
    switching.isPending || available.isError || preferences.isError ? undefined : active;
  return {
    workspaces,
    activeWorkspace,
    activeWorkspaceId: activeWorkspace?.id,
    role: activeWorkspace?.role,
    permissions: activeWorkspace?.permissions ?? [],
    loading: available.isPending || preferences.isPending || switching.isPending,
    error: available.error ?? preferences.error ?? switching.error,
    switchWorkspace: switching.mutateAsync,
    refresh: async () => {
      await Promise.all(
        [
          'workspaces',
          'ui-preferences',
          'workspace',
          'notifications',
          'search',
          'getting-started',
        ].map((key) => cache.invalidateQueries({ queryKey: [key] }))
      );
    },
  };
}

function Scope({ children }: { children: ReactNode }) {
  return <Context.Provider value={useWorkspaceState()}>{children}</Context.Provider>;
}

function AccountCache({ children }: { children: ReactNode }) {
  const [cache] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { retry: false, staleTime: 15_000 } },
      })
  );
  return (
    <QueryClientProvider client={cache}>
      <Scope>{children}</Scope>
    </QueryClientProvider>
  );
}

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  return <AccountCache key={user?.id}>{children}</AccountCache>;
}

export function useWorkspace() {
  const context = useContext(Context);
  if (!context) throw new Error('Workspace context is unavailable');
  return context;
}

export function useWorkspaceDetails(id: string) {
  return useQuery({
    queryKey: ['workspace', id, 'details'],
    queryFn: ({ signal }) => apiClient.get<Workspace>(workspaceEndpoint(id), signal),
  });
}
