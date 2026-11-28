'use client';

import { useState } from 'react';
import Link from 'next/link';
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
import { useWorkspace, type PageData } from '@/features/workspaces/context';
import {
  applications,
  endpoint,
  environmentTypes,
  projectPath,
  useProjectMutation,
  useProjectQuery,
  type Environment,
  type Event,
  type Overview,
  type Project,
} from './data';
import {
  ConfigurationFields,
  EditForm,
  EnvironmentFields,
  Fields,
  configurationValues,
  environmentValues,
  split,
  type ConfigurationKind,
} from './forms';
import { LifecycleAction, ProjectBadges } from './list';

const tabs = [
  ['', 'Overview'],
  ['environments', 'Environments'],
  ['test-suites', 'Test Suites'],
  ['test-runs', 'Test Runs'],
  ['bugs', 'Bugs'],
  ['reports', 'Reports'],
  ['activity', 'Activity'],
  ['settings', 'Settings'],
] as const;

function Events({ items }: { items: Event[] }) {
  return items.length ? (
    <ul className="space-y-2">
      {items.map((item) => (
        <li className="border-b pb-2 text-sm" key={item.id}>
          <p className="font-medium capitalize">{item.event_type.replace(/[._]/g, ' ')}</p>
          <p className="text-muted-foreground">
            {item.actor ?? 'System'} · {new Date(item.created_at).toLocaleString()}
          </p>
          {item.metadata.changed_fields?.length ? (
            <p>Changed {item.metadata.changed_fields.join(', ')}</p>
          ) : null}
        </li>
      ))}
    </ul>
  ) : (
    <Empty>No project activity to display.</Empty>
  );
}

function OverviewPanel({ id }: { id: string }) {
  const query = useProjectQuery<Overview>(id, '/overview');
  const [selected, setSelected] = useState('');
  const [verificationOpen, setVerificationOpen] = useState(false);
  if (query.isPending) return <Loading />;
  if (query.isError) return <ErrorMessage error={query.error} />;
  const { project, environments, activity, testing_preferences: testing } = query.data;
  const environment =
    environments.find((item) => item.id === selected) ??
    environments.find((item) => item.is_default) ??
    environments[0];
  return (
    <div className="space-y-4">
      {environment && (
        <section className={`${panelClass} space-y-2`}>
          <label className="block max-w-sm text-sm">
            Environment
            <select
              className={fieldClass}
              value={environment.id}
              onChange={(event) => setSelected(event.target.value)}
            >
              {environments.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                  {item.is_default ? ' · Default' : ''}
                </option>
              ))}
            </select>
          </label>
          <p className="break-all text-sm text-muted-foreground">
            {environment.base_url} · {environment.verification_status}
          </p>
          {environment.verification_status !== 'verified' && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-primary/30 bg-primary/5 p-3">
              <p className="text-sm">
                Verify authorization for this environment before automated testing.
              </p>
              <Dialog open={verificationOpen} onOpenChange={setVerificationOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" variant="outline">
                    Verify website
                  </Button>
                </DialogTrigger>
                {verificationOpen && (
                  <DialogContent>
                    <DialogTitle>Step 6 · Website verification</DialogTitle>
                    <DialogDescription>
                      Ownership verification will be available in Step 6. This environment remains
                      unverified until that process succeeds.
                    </DialogDescription>
                  </DialogContent>
                )}
              </Dialog>
            </div>
          )}
        </section>
      )}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          'Total test runs',
          'Passed tests',
          'Failed tests',
          'Open bugs',
          'Critical bugs',
          'Quality score',
          'Average duration',
          'Last tested',
        ].map((label) => (
          <div key={label} className={panelClass}>
            <h2 className="text-sm text-muted-foreground">{label}</h2>
            <p className="mt-1 font-semibold">Not available</p>
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <section className={panelClass}>
          <h2 className="font-semibold">Website information</h2>
          <p className="break-all text-sm">{project.website_url}</p>
          <p className="text-sm">
            {applications[project.application_type]} · {project.environment_count} active
            environments
          </p>
          <p className="text-sm text-muted-foreground">
            Declaration recorded {new Date(project.authorization_declared_at).toLocaleDateString()}{' '}
            · {project.authorization_terms_version}
          </p>
        </section>
        <section className={panelClass}>
          <h2 className="font-semibold">Testing configuration</h2>
          <p className="text-sm">
            {String(testing.max_pages)} pages · {String(testing.max_duration_seconds)} seconds ·{' '}
            {String(testing.browsers)}
          </p>
          <Link className="text-sm text-primary" href={projectPath(id) + '/settings'}>
            View testing defaults and scope
          </Link>
        </section>
        <section className={panelClass}>
          <h2 className="font-semibold">Getting started</h2>
          <ul className="space-y-1 text-sm">
            <li>✓ Website registered</li>
            <li>✓ Initial environment configured</li>
            <li>✓ Authorization declared</li>
            <li>
              {project.verification_status === 'verified' ? '✓' : '○'} Verify active environments
            </li>
            <li>○ Run the first test</li>
          </ul>
        </section>
        <section className={panelClass}>
          <h2 className="mb-2 font-semibold">Recent activity</h2>
          <Events items={activity} />
        </section>
        <section className={panelClass}>
          <h2 className="mb-2 font-semibold">Recent test runs</h2>
          <Empty>Automated testing is unavailable.</Empty>
        </section>
        <section className={panelClass}>
          <h2 className="mb-2 font-semibold">Recent bugs</h2>
          <Empty>Bug reports will appear when testing and bug tracking are available.</Empty>
        </section>
      </div>
    </div>
  );
}

function ActivityPanel({ id }: { id: string }) {
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const query = useProjectQuery<PageData<Event>>(
    id,
    '/activity',
    `?page=${page}&q=${encodeURIComponent(q)}`
  );
  return (
    <section className={`${panelClass} space-y-3`}>
      <h2 className="font-semibold">Project activity</h2>
      <input
        className={fieldClass}
        aria-label="Search project activity"
        placeholder="Search events and actors"
        maxLength={100}
        value={q}
        onChange={(e) => {
          setPage(1);
          setQ(e.target.value);
        }}
      />
      {query.isPending && <Loading />}
      <ErrorMessage error={query.error} />
      {!query.isError && query.data && (
        <>
          <Events items={query.data.items} />
          <Pagination page={page} hasMore={query.data.has_more} setPage={setPage} />
        </>
      )}
    </section>
  );
}

function EnvironmentForm({
  id,
  row,
  website,
  close,
}: {
  id: string;
  row?: Environment;
  website: string;
  close: () => void;
}) {
  const mutation = useProjectMutation<Environment>();
  const base = endpoint(id) + '/environments';
  return (
    <EditForm
      title={row ? 'Edit environment' : 'Add environment'}
      error={mutation.error}
      pending={mutation.isPending}
      onSubmit={(event) => {
        event.preventDefault();
        mutation.mutate(
          {
            path: row ? `${base}/${row.id}` : base,
            method: row ? 'patch' : 'post',
            data: environmentValues(new FormData(event.currentTarget)),
          },
          { onSuccess: close }
        );
      }}
    >
      <EnvironmentFields environment={row} defaultUrl={website} />
      {row && (
        <p className="text-sm text-muted-foreground">
          Changing the base URL resets verification for this environment.
        </p>
      )}
    </EditForm>
  );
}

function EnvironmentsPanel({ project, write }: { project: Project; write: boolean }) {
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [type, setType] = useState('');
  const [edit, setEdit] = useState<Environment | 'new' | null>(null);
  const base = endpoint(project.id) + '/environments';
  const params = new URLSearchParams({ page: String(page), q });
  if (status) params.set('status', status);
  if (type) params.set('environment_type', type);
  const query = useProjectQuery<PageData<Environment>>(project.id, '/environments', `?${params}`);
  const mutation = useProjectMutation<Environment>();
  return (
    <section className="space-y-3">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-semibold">Environments</h2>
        {write && (
          <Button onClick={() => setEdit(edit === 'new' ? null : 'new')}>Add environment</Button>
        )}
      </header>
      {write && edit && (
        <EnvironmentForm
          key={edit === 'new' ? 'new' : edit.id}
          id={project.id}
          row={edit === 'new' ? undefined : edit}
          website={project.website_url}
          close={() => setEdit(null)}
        />
      )}
      <div className="grid gap-2 sm:grid-cols-3">
        <input
          className={fieldClass}
          aria-label="Search environments"
          maxLength={100}
          placeholder="Search environments"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
        />
        <select
          className={fieldClass}
          aria-label="Environment type filter"
          value={type}
          onChange={(e) => {
            setType(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All types</option>
          {environmentTypes.map((value) => (
            <option key={value}>{value}</option>
          ))}
        </select>
        <select
          className={fieldClass}
          aria-label="Environment status filter"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="archived">Archived</option>
        </select>
      </div>
      {query.isPending && <Loading />}
      <ErrorMessage error={query.error ?? mutation.error} />
      {query.data?.items.length === 0 && <Empty>No environments match these filters.</Empty>}
      {!query.isError &&
        query.data?.items.map((row) => (
          <article key={row.id} className={`${panelClass} space-y-2`}>
            <h3 className="font-semibold">
              {row.name}
              {row.is_default ? ' · Default' : ''}
            </h3>
            <p className="break-all text-sm">{row.base_url}</p>
            <p className="text-sm capitalize text-muted-foreground">
              {row.environment_type} · {row.status} · {row.verification_status}
            </p>
            {row.description && <p className="text-sm">{row.description}</p>}
            {write && (
              <div className="flex flex-wrap gap-2">
                {row.status === 'active' && (
                  <Button size="sm" variant="outline" onClick={() => setEdit(row)}>
                    Edit environment
                  </Button>
                )}
                {row.status === 'active' && !row.is_default && (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={mutation.isPending}
                    onClick={() => mutation.mutate({ path: `${base}/${row.id}/set-default` })}
                  >
                    Set default
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  disabled={
                    mutation.isPending ||
                    (row.status === 'active' && project.environment_count <= 1)
                  }
                  onClick={() =>
                    mutation.mutate({
                      path: `${base}/${row.id}/${row.status === 'active' ? 'archive' : 'restore'}`,
                    })
                  }
                >
                  {row.status === 'active' ? 'Archive environment' : 'Restore environment'}
                </Button>
              </div>
            )}
          </article>
        ))}
      {!query.isError && query.data && (
        <Pagination page={page} hasMore={query.data.has_more} setPage={setPage} />
      )}
    </section>
  );
}

function ConfigurationPanel({
  id,
  kind,
  write,
}: {
  id: string;
  kind: ConfigurationKind;
  write: boolean;
}) {
  const names = {
    testing: ['Testing defaults', 'testing-preferences'],
    scope: ['Testing scope', 'scope'],
    notifications: ['Notifications', 'notification-preferences'],
  };
  const [title, suffix] = names[kind];
  const query = useProjectQuery<Record<string, unknown>>(id, '/' + suffix);
  const save = useProjectMutation();
  if (query.isPending) return <Loading />;
  if (query.isError) return <ErrorMessage error={query.error} />;
  return (
    <EditForm
      title={title}
      disabled={!write}
      pending={save.isPending}
      success={save.isSuccess}
      error={save.error}
      onSubmit={(event) => {
        event.preventDefault();
        save.mutate({
          path: endpoint(id) + '/' + suffix,
          method: 'patch',
          data: configurationValues(new FormData(event.currentTarget), kind),
        });
      }}
    >
      {kind === 'scope' && (
        <p className="text-sm text-muted-foreground">
          Separate entries with commas. Proposed origins require independent verification before
          testing. Path exclusions supplement authorization controls.
        </p>
      )}
      {kind === 'notifications' && (
        <p className="text-sm text-muted-foreground">
          Test, regression and bug notifications are stored for future modules.
        </p>
      )}
      <ConfigurationFields kind={kind} values={query.data} />
    </EditForm>
  );
}

function SettingsPanel({
  project,
  write,
  lifecycle,
}: {
  project: Project;
  write: boolean;
  lifecycle: boolean;
}) {
  const save = useProjectMutation<Project>();
  return (
    <div className="max-w-3xl space-y-4">
      <EditForm
        title="General"
        disabled={!write}
        pending={save.isPending}
        success={save.isSuccess}
        error={save.error}
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          save.mutate({
            path: endpoint(project.id),
            method: 'patch',
            data: {
              name: form.get('name'),
              description: form.get('description') || null,
              application_type: form.get('application_type'),
              tags: split(form.get('tags')),
              avatar_url: form.get('avatar_url') || null,
            },
          });
        }}
      >
        <Fields project={project} />
        <label className="block text-sm">
          Avatar URL
          <input
            name="avatar_url"
            type="url"
            className={fieldClass}
            defaultValue={project.avatar_url ?? ''}
          />
        </label>
      </EditForm>
      {(['testing', 'scope', 'notifications'] as const).map((kind) => (
        <ConfigurationPanel key={kind} id={project.id} kind={kind} write={write} />
      ))}
      {lifecycle && (
        <section className={`${panelClass} space-y-2`}>
          <h2 className="font-semibold">Danger zone</h2>
          <LifecycleAction project={project} />
        </section>
      )}
    </div>
  );
}

export function ProjectDetail({ id, tab = '' }: { id: string; tab?: string }) {
  const query = useProjectQuery<Project>(id);
  const state = useWorkspace();
  if (state.loading || query.isPending) return <Loading label="Loading project" />;
  if (query.error) return <ErrorMessage error={query.error} />;
  if (!query.data) return <Empty>Project unavailable.</Empty>;
  const project = query.data;
  const workspace = state.workspaces.find((row) => row.id === project.workspace_id);
  const write =
    workspace?.permissions.includes('project:write') === true && project.status === 'active';
  const lifecycle = workspace?.permissions.includes('project:archive') === true;
  return (
    <section className="space-y-5">
      <header className={`${panelClass} space-y-3`}>
        <p className="text-sm text-muted-foreground">
          {workspace?.name ?? 'Workspace'} /{' '}
          <Link className="text-primary" href="/dashboard/projects">
            Projects
          </Link>
        </p>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="rounded-lg bg-primary/10 p-3 text-primary">
              {project.name.slice(0, 2).toUpperCase()}
            </span>
            <h1 className="text-3xl font-semibold">{project.name}</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            {write && (
              <Button variant="outline" asChild>
                <Link href={projectPath(id) + '/settings'}>Edit project</Link>
              </Button>
            )}
            {lifecycle && <LifecycleAction project={project} />}
          </div>
        </div>
        <p className="break-all text-sm text-muted-foreground">{project.website_url}</p>
        {project.description && <p>{project.description}</p>}
        <ProjectBadges project={project} />
      </header>
      <nav aria-label="Project navigation" className="flex flex-wrap gap-2">
        {tabs.map(([path, label]) => (
          <Button asChild key={path} size="sm" variant={tab === path ? 'default' : 'ghost'}>
            <Link
              aria-current={tab === path ? 'page' : undefined}
              href={projectPath(id) + (path ? '/' + path : '')}
            >
              {label}
            </Link>
          </Button>
        ))}
      </nav>
      {tab === '' && <OverviewPanel id={id} />}
      {tab === 'environments' && <EnvironmentsPanel project={project} write={write} />}
      {tab === 'activity' && <ActivityPanel id={id} />}
      {tab === 'settings' && (
        <SettingsPanel project={project} write={write} lifecycle={lifecycle} />
      )}
      {['test-suites', 'test-runs', 'bugs', 'reports'].includes(tab) && (
        <section className={panelClass}>
          <h2 className="mb-2 font-semibold">{tabs.find(([path]) => path === tab)?.[1]}</h2>
          <Empty>This feature will be available in a later step.</Empty>
        </section>
      )}
    </section>
  );
}
