'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/services/api-client';
import { useWorkspace, type PageData } from '@/features/workspaces/context';

export const applications = {
  saas: 'SaaS application',
  ecommerce: 'E-commerce',
  business: 'Business website',
  portfolio: 'Portfolio',
  web: 'Web application',
  admin: 'Admin dashboard',
  api: 'API service',
  education: 'Educational platform',
  other: 'Other',
};
export const environmentTypes = ['development', 'staging', 'production', 'preview', 'qa', 'other'];
export const verificationStates = [
  'unverified',
  'pending',
  'verified',
  'failed',
  'expired',
  'revoked',
];
export const projectPath = (id: string) => `/dashboard/projects/${id}`;
export const endpoint = (id: string) => `/projects/${id}`;
export const directory = (workspace: string) => `/workspaces/${workspace}/projects`;

export interface Project {
  id: string;
  workspace_id: string;
  name: string;
  website_url: string;
  description: string | null;
  application_type: keyof typeof applications;
  status: 'active' | 'archived';
  verification_status: string;
  tags: string[];
  avatar_url: string | null;
  environment_count: number;
  created_at: string;
  updated_at: string;
  authorization_declared_at: string;
  authorization_terms_version: string;
}
export interface Environment {
  id: string;
  name: string;
  environment_type: string;
  base_url: string;
  description: string | null;
  is_default: boolean;
  verification_status: string;
  status: 'active' | 'archived';
}
export interface ProjectPage extends PageData<Project> {
  summary: Record<'total' | 'active' | 'verified' | 'pending' | 'archived', number>;
}
export interface Event {
  id: string;
  event_type: string;
  actor: string | null;
  created_at: string;
  metadata: { changed_fields?: string[] };
}
export interface Overview {
  project: Project;
  environments: Environment[];
  testing_preferences: Record<string, unknown>;
  activity: Event[];
}
export interface Draft {
  name?: string;
  url: string;
  description?: string;
}

export function useDraft() {
  return useQuery({
    queryKey: ['website-draft'],
    queryFn: ({ signal }) =>
      apiClient.get<{ draft: Draft | null }>('/onboarding/website-draft', signal),
  });
}

export function useProjectQuery<T>(id: string, resource = '', params = '') {
  const { activeWorkspaceId, loading } = useWorkspace();
  return useQuery({
    queryKey: ['workspace', activeWorkspaceId, 'project', id, resource, params],
    enabled: !loading,
    queryFn: ({ signal }) => apiClient.get<T>(`${endpoint(id)}${resource}${params}`, signal),
  });
}

export function useProjectMutation<T>() {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: ({
      path,
      data,
      method = 'post',
    }: {
      path: string;
      data?: unknown;
      method?: 'post' | 'patch' | 'delete';
    }) =>
      method === 'delete' ? apiClient.delete<T>(path) : apiClient[method]<T>(path, data ?? {}),
    onSuccess: async () => {
      await Promise.all(
        ['workspace', 'notifications', 'website-draft', 'getting-started', 'search'].map((key) =>
          cache.invalidateQueries({ queryKey: [key] })
        )
      );
    },
  });
}
