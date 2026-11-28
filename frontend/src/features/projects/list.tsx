'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { LayoutGrid, List, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Empty,
  ErrorMessage,
  Loading,
  Pagination,
  fieldClass,
  panelClass,
} from '@/features/dashboard/ui';
import { useWorkspace } from '@/features/workspaces/context';
import { apiClient } from '@/services/api-client';
import {
  applications,
  directory,
  endpoint,
  environmentTypes,
  projectPath,
  useDraft,
  useProjectMutation,
  verificationStates,
  type Project,
  type ProjectPage,
} from './data';
import { useState } from 'react';

export function WebsiteDraftCard() {
  const draft = useDraft();
  const { permissions, loading } = useWorkspace();
  const discard = useProjectMutation<void>();
  const [open, setOpen] = useState(false);
  if (loading || !permissions.includes('project:write')) return null;
  if (draft.error) return <ErrorMessage error={draft.error} />;
  if (!draft.data?.draft) return null;
  return (
    <aside className={`${panelClass} flex flex-wrap items-center justify-between gap-3`}>
      <div>
        <h2 className="font-semibold">Continue project setup</h2>
        <p className="break-all text-sm text-muted-foreground">
          {draft.data.draft.name || draft.data.draft.url}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button asChild>
          <Link href="/dashboard/projects/new?draft=1">Continue setup</Link>
        </Button>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant="outline">Discard draft</Button>
          </DialogTrigger>
          {open && (
            <DialogContent>
              <DialogTitle>Discard this website draft?</DialogTitle>
              <DialogDescription>
                The saved onboarding website will no longer be offered for conversion.
              </DialogDescription>
              <ErrorMessage error={discard.error} />
              <Button
                variant="destructive"
                disabled={discard.isPending}
                onClick={() =>
                  discard.mutate(
                    { path: '/onboarding/website-draft', method: 'delete' },
                    { onSuccess: () => setOpen(false) }
                  )
                }
              >
                Discard draft
              </Button>
            </DialogContent>
          )}
        </Dialog>
      </div>
    </aside>
  );
}

export function LifecycleAction({ project }: { project: Project }) {
  const [open, setOpen] = useState(false);
  const mutation = useProjectMutation<Project>();
  const action = project.status === 'active' ? 'archive' : 'restore';
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="capitalize">
          {action} project
        </Button>
      </DialogTrigger>
      {open && (
        <DialogContent>
          <DialogTitle className="capitalize">{action} project?</DialogTitle>
          <DialogDescription>
            {action === 'archive'
              ? 'Archiving preserves project data and makes configuration read-only.'
              : 'Restore this project and its existing configuration.'}
          </DialogDescription>
          <ErrorMessage error={mutation.error} />
          <Button
            variant={action === 'archive' ? 'destructive' : 'default'}
            disabled={mutation.isPending}
            className="capitalize"
            onClick={() =>
              mutation.mutate(
                { path: `${endpoint(project.id)}/${action}` },
                { onSuccess: () => setOpen(false) }
              )
            }
          >
            {action} project
          </Button>
        </DialogContent>
      )}
    </Dialog>
  );
}

export function ProjectBadges({ project }: { project: Project }) {
  return (
    <div className="flex flex-wrap gap-2 text-xs capitalize">
      {[project.status, project.verification_status].map((status) => (
        <span className="rounded-full border bg-muted px-2 py-1" key={status}>
          {status}
        </span>
      ))}
    </div>
  );
}

function Actions({
  project,
  edit,
  lifecycle,
}: {
  project: Project;
  edit: boolean;
  lifecycle: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button size="sm" asChild>
        <Link href={projectPath(project.id)}>View project</Link>
      </Button>
      {edit && project.status === 'active' && (
        <Button size="sm" variant="outline" asChild>
          <Link href={projectPath(project.id) + '/settings'}>Edit project</Link>
        </Button>
      )}
      <Button size="sm" variant="outline" asChild>
        <Link href={projectPath(project.id) + '/environments'}>Environments</Link>
      </Button>
      {lifecycle && <LifecycleAction project={project} />}
      <span title="Verification and automated testing are required">
        <Button size="sm" disabled variant="ghost">
          Run test
        </Button>
      </span>
    </div>
  );
}

const filters = [
  ['application_type', 'Application type', Object.entries(applications)],
  ['status', 'Project status', ['active', 'archived'].map((value) => [value, value])],
  ['verification', 'Verification', verificationStates.map((value) => [value, value])],
  ['environment_type', 'Environment type', environmentTypes.map((value) => [value, value])],
  [
    'sort',
    'Sort by',
    [
      ['updated', 'Recently updated'],
      ['created', 'Recently created'],
      ['name_asc', 'Name A–Z'],
      ['name_desc', 'Name Z–A'],
    ],
  ],
] as const;

export function ProjectsDirectory() {
  const state = useWorkspace();
  const params = useSearchParams();
  const router = useRouter();
  const view = params.get('view') === 'list' ? 'list' : 'grid';
  const page = Number(params.get('page')) || 1;
  const queryString = new URLSearchParams(params.toString());
  queryString.delete('view');
  const workspaceId = state.activeWorkspaceId;
  const query = useQuery({
    queryKey: ['workspace', workspaceId, 'projects', queryString.toString()],
    enabled: !!workspaceId && !state.loading,
    queryFn: ({ signal }) =>
      apiClient.get<ProjectPage>(`${directory(workspaceId!)}?${queryString}`, signal),
  });
  function change(changes: Record<string, string>, reset = true) {
    const next = new URLSearchParams(params.toString());
    if (reset) next.delete('page');
    Object.entries(changes).forEach(([key, value]) =>
      value ? next.set(key, value) : next.delete(key)
    );
    router.replace(`/dashboard/projects?${next}`, { scroll: false });
  }
  if (state.loading) return <Loading label="Loading workspace" />;
  if (state.error) return <ErrorMessage error={state.error} />;
  if (!state.activeWorkspace) return <Empty>Create or select a workspace to view projects.</Empty>;
  const edit = state.permissions.includes('project:write');
  const lifecycle = state.permissions.includes('project:archive');
  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Projects</h1>
          <p className="text-sm text-muted-foreground">
            {state.activeWorkspace.name}
            {query.data ? ` · ${query.data.summary.total} projects` : ''}
          </p>
        </div>
        {edit && (
          <Button asChild>
            <Link href="/dashboard/projects/new">
              <Plus className="mr-2 h-4 w-4" />
              Create project
            </Link>
          </Button>
        )}
      </header>
      <WebsiteDraftCard />
      {query.data && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {(
            [
              ['total', 'Total projects'],
              ['active', 'Active'],
              ['verified', 'Verified'],
              ['pending', 'Awaiting verification'],
              ['archived', 'Archived'],
            ] as const
          ).map(([key, label]) => (
            <div key={key} className={panelClass}>
              <div className="text-sm text-muted-foreground">{label}</div>
              <div className="text-xl font-semibold">{query.data.summary[key]}</div>
            </div>
          ))}
        </div>
      )}
      <form
        key={queryString.toString()}
        className={`${panelClass} grid gap-3 sm:grid-cols-3`}
        onSubmit={(event) => {
          event.preventDefault();
          change(
            Object.fromEntries(
              Array.from(new FormData(event.currentTarget).entries()).map(([key, value]) => [
                key,
                String(value).trim(),
              ])
            )
          );
        }}
      >
        <label className="text-sm">
          Search projects
          <input
            name="q"
            className={fieldClass}
            defaultValue={params.get('q') ?? ''}
            maxLength={100}
            placeholder="Name or URL"
          />
        </label>
        {filters.map(([key, label, options]) => (
          <label className="text-sm" key={key}>
            {label}
            <select
              name={key}
              className={fieldClass}
              defaultValue={params.get(key) ?? (key === 'sort' ? 'updated' : '')}
            >
              {key !== 'sort' && <option value="">All</option>}
              {options.map(([value, text]) => (
                <option key={value} value={value}>
                  {text}
                </option>
              ))}
            </select>
          </label>
        ))}
        <label className="text-sm">
          Tag
          <input
            name="tag"
            maxLength={40}
            className={fieldClass}
            defaultValue={params.get('tag') ?? ''}
          />
        </label>
        <label className="text-sm">
          Created from
          <input
            name="start"
            type="date"
            className={fieldClass}
            defaultValue={params.get('start') ?? ''}
          />
        </label>
        <label className="text-sm">
          Created through
          <input
            name="end"
            type="date"
            className={fieldClass}
            defaultValue={params.get('end') ?? ''}
          />
        </label>
        <div className="flex flex-wrap gap-2 sm:col-span-3">
          <Button type="submit">Apply filters</Button>
          <Button asChild variant="outline">
            <Link href="/dashboard/projects">Clear filters</Link>
          </Button>
          <div className="ml-auto flex gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Grid view"
              aria-pressed={view === 'grid'}
              onClick={() => change({ view: 'grid' }, false)}
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="List view"
              aria-pressed={view === 'list'}
              onClick={() => change({ view: 'list' }, false)}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </form>
      <ErrorMessage error={query.error} />
      {query.isPending && <Loading label="Loading projects" />}
      {query.data?.items.length === 0 && <Empty>No projects match these filters.</Empty>}
      {!query.isError &&
        query.data &&
        (view === 'grid' ? (
          <div className="grid gap-3 lg:grid-cols-2">
            {query.data.items.map((project) => (
              <article key={project.id} className={`${panelClass} space-y-3`}>
                <header>
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-primary/10 p-2 text-xs text-primary">
                      {project.name.slice(0, 2).toUpperCase()}
                    </span>
                    <h2 className="font-semibold">{project.name}</h2>
                  </div>
                  <p className="break-all text-sm text-muted-foreground">{project.website_url}</p>
                </header>
                <ProjectBadges project={project} />
                <p className="text-sm">{project.description}</p>
                <p className="text-sm text-muted-foreground">
                  {applications[project.application_type]} · {project.environment_count} active
                  environments
                </p>
                <p className="text-xs text-muted-foreground">
                  Created {new Date(project.created_at).toLocaleDateString()} · Updated{' '}
                  {new Date(project.updated_at).toLocaleDateString()}
                </p>
                <p className="text-xs">{project.tags.join(' · ')}</p>
                <Actions project={project} edit={edit} lifecycle={lifecycle} />
              </article>
            ))}
          </div>
        ) : (
          <div className={`${panelClass} overflow-x-auto`}>
            <table className="w-full text-left text-sm">
              <thead>
                <tr>
                  {['Project', 'Type and environments', 'Status', 'Activity', 'Actions'].map(
                    (label) => (
                      <th className="p-2" key={label}>
                        {label}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody>
                {query.data.items.map((project) => (
                  <tr className="border-t" key={project.id}>
                    <td className="p-2">
                      <strong>{project.name}</strong>
                      <div className="break-all text-muted-foreground">{project.website_url}</div>
                      <div>{project.tags.join(' · ')}</div>
                    </td>
                    <td className="p-2">
                      {applications[project.application_type]} · {project.environment_count}
                    </td>
                    <td className="p-2">
                      <ProjectBadges project={project} />
                    </td>
                    <td className="p-2">{new Date(project.updated_at).toLocaleDateString()}</td>
                    <td className="p-2">
                      <Actions project={project} edit={edit} lifecycle={lifecycle} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      {!query.isError && query.data && (
        <Pagination
          page={page}
          hasMore={query.data.has_more}
          setPage={(value) => change({ page: String(value) }, false)}
        />
      )}
    </section>
  );
}
