'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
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
import { apiClient } from '@/services/api-client';
import {
  useWorkspace,
  useWorkspaceDetails,
  workspaceEndpoint,
  workspacePath,
  type Workspace,
} from './context';

const types = ['personal', 'company', 'agency', 'team'];
const list = (value: FormDataEntryValue | null) =>
  String(value ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

export function WorkspacesPage() {
  const [page, setPage] = useState(1);
  const query = useQuery({
    queryKey: ['workspaces', 'directory', page],
    queryFn: () =>
      apiClient.get<Workspace[]>(`/workspaces?include_archived=true&page=${page}&limit=20`),
  });
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">Workspaces</h1>
        <Button asChild>
          <Link href="/dashboard/workspaces/new">
            <Plus className="mr-2 h-4 w-4" />
            Create workspace
          </Link>
        </Button>
      </div>
      <ErrorMessage error={query.error} />
      {query.isPending && <Loading label="Loading workspaces" />}
      {query.data?.length === 0 && (
        <Empty>
          {page === 1 ? 'Create a workspace to organize your testing.' : 'No more workspaces.'}
        </Empty>
      )}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {query.data?.map((item) => (
          <Link
            className={`${panelClass} block hover:border-primary`}
            key={item.id}
            href={workspacePath(item.id)}
          >
            <h2 className="font-semibold">{item.name}</h2>
            {item.description && (
              <p className="my-1 line-clamp-2 text-sm text-muted-foreground">{item.description}</p>
            )}
            <p className="text-sm capitalize text-muted-foreground">
              {item.role} · {item.status}
            </p>
          </Link>
        ))}
      </div>
      {query.data && (
        <Pagination page={page} hasMore={query.data.length === 20} setPage={setPage} />
      )}
    </section>
  );
}

function WorkspaceForm({ workspace }: { workspace?: Workspace }) {
  const router = useRouter();
  const { refresh } = useWorkspace();
  const key = useRef<string>();
  const submitLock = useRef(false);
  const [dirty, setDirty] = useState(false);
  const [saved, setSaved] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const save = useMutation({
    mutationFn: (data: object) =>
      workspace
        ? apiClient.patch<Workspace>(workspaceEndpoint(workspace.id), data)
        : apiClient.post<Workspace>('/workspaces', {
            ...data,
            creation_key: (key.current ??= crypto.randomUUID()),
          }),
    onSuccess: async (data) => {
      setDirty(false);
      setSaved(true);
      await refresh();
      if (!workspace) router.replace(workspacePath(data.id));
    },
  });
  const canEdit =
    !workspace ||
    (workspace.status === 'active' && workspace.permissions.includes('settings:write'));

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitLock.current || !canEdit) return;
    submitLock.current = true;
    const form = new FormData(event.currentTarget);
    const value = (name: string) => String(form.get(name) || '').trim() || null;
    try {
      await save.mutateAsync({
        name: value('name'),
        description: value('description'),
        avatar_url: value('avatar_url'),
        workspace_type: value('workspace_type'),
        company_name: value('company_name'),
        industry: value('industry'),
        team_size: value('team_size'),
        timezone: value('timezone'),
        default_testing_preferences: {
          test_types: list(form.get('test_types')),
          browsers: list(form.get('browsers')),
          viewports: list(form.get('viewports')),
        },
      });
    } catch {
      /* The form renders the mutation error. */
    } finally {
      submitLock.current = false;
    }
  }

  const cancelPath = workspace ? workspacePath(workspace.id) : '/dashboard/workspaces';
  return (
    <form
      className={`${panelClass} max-w-3xl space-y-4`}
      onChange={() => {
        setDirty(true);
        setSaved(false);
      }}
      onSubmit={submit}
    >
      {!canEdit && (
        <p className="text-sm text-muted-foreground">
          {workspace?.status === 'archived'
            ? 'Restore this workspace to edit settings.'
            : 'Your role has read-only access to workspace settings.'}
        </p>
      )}
      <fieldset disabled={!canEdit || save.isPending} className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1 text-sm">
          Workspace name
          <input
            name="name"
            className={fieldClass}
            required
            minLength={2}
            maxLength={120}
            defaultValue={workspace?.name}
          />
        </label>
        <label className="grid gap-1 text-sm">
          Workspace type
          <select
            className={fieldClass}
            name="workspace_type"
            defaultValue={workspace?.workspace_type ?? 'personal'}
          >
            {types.map((type) => (
              <option key={type} value={type}>
                {type[0].toUpperCase() + type.slice(1)}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-sm sm:col-span-2">
          Description
          <textarea
            name="description"
            className={fieldClass}
            maxLength={2000}
            defaultValue={workspace?.description ?? ''}
          />
        </label>
        <label className="grid gap-1 text-sm">
          Company name
          <input
            name="company_name"
            className={fieldClass}
            maxLength={100}
            defaultValue={workspace?.company_name ?? ''}
          />
        </label>
        <label className="grid gap-1 text-sm">
          Industry
          <input
            name="industry"
            className={fieldClass}
            maxLength={100}
            defaultValue={workspace?.industry ?? ''}
          />
        </label>
        <label className="grid gap-1 text-sm">
          Team size
          <input
            name="team_size"
            className={fieldClass}
            maxLength={100}
            defaultValue={workspace?.team_size ?? ''}
          />
        </label>
        <label className="grid gap-1 text-sm">
          Avatar URL
          <input
            name="avatar_url"
            className={fieldClass}
            type="url"
            maxLength={2048}
            defaultValue={workspace?.avatar_url ?? ''}
          />
        </label>
        <label className="grid gap-1 text-sm sm:col-span-2">
          Timezone
          <input
            name="timezone"
            className={fieldClass}
            required
            maxLength={64}
            placeholder="Asia/Kolkata"
            defaultValue={workspace?.timezone ?? 'UTC'}
          />
        </label>
        {workspace && (
          <div className="space-y-3 sm:col-span-2">
            <h2 className="font-semibold">Default testing preferences</h2>
            <p className="text-sm text-muted-foreground">Separate multiple values with commas.</p>
            {(
              [
                ['test_types', 'Test types'],
                ['browsers', 'Browsers'],
                ['viewports', 'Devices and viewports'],
              ] as const
            ).map(([name, label]) => (
              <label className="grid gap-1 text-sm" key={name}>
                {label}
                <input
                  className={fieldClass}
                  name={name}
                  maxLength={1000}
                  defaultValue={workspace.default_testing_preferences[name]?.join(', ') ?? ''}
                />
              </label>
            ))}
          </div>
        )}
      </fieldset>
      <ErrorMessage error={save.error} />
      {saved && (
        <p role="status" className="text-sm text-primary">
          Workspace saved.
        </p>
      )}
      <div className="flex items-center gap-2">
        {canEdit && (
          <Button type="submit" disabled={save.isPending || (!!workspace && !dirty)}>
            {save.isPending ? 'Saving…' : workspace ? 'Save changes' : 'Create workspace'}
          </Button>
        )}
        <Button
          type="button"
          variant="outline"
          onClick={() => (dirty ? setDiscardOpen(true) : router.push(cancelPath))}
        >
          Cancel
        </Button>
        {dirty && <span className="text-sm text-muted-foreground">Unsaved changes</span>}
      </div>
      <Dialog open={discardOpen} onOpenChange={setDiscardOpen}>
        <DialogContent>
          <DialogTitle>Discard unsaved changes?</DialogTitle>
          <DialogDescription>Your changes to this workspace will be lost.</DialogDescription>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => setDiscardOpen(false)}>
              Keep editing
            </Button>
            <Button type="button" variant="destructive" onClick={() => router.push(cancelPath)}>
              Discard changes
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </form>
  );
}

export function NewWorkspacePage() {
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold">Create workspace</h1>
      <WorkspaceForm />
    </section>
  );
}

export function WorkspaceSettings({ id }: { id: string }) {
  const query = useWorkspaceDetails(id);
  return (
    <section className="space-y-4">
      <Link href={workspacePath(id)} className="text-sm text-primary hover:underline">
        Back to workspace
      </Link>
      <h1 className="text-2xl font-semibold">Workspace settings</h1>
      <ErrorMessage error={query.error} />
      {query.isPending && <Loading />}
      {!query.isError && query.data && <WorkspaceForm key={query.data.id} workspace={query.data} />}
    </section>
  );
}

export function WorkspaceDetail({ id }: { id: string }) {
  const query = useWorkspaceDetails(id);
  const { workspaces, refresh, activeWorkspaceId, switchWorkspace, loading, error } =
    useWorkspace();
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [replacement, setReplacement] = useState('');
  const workspace = query.data;
  const archive = useMutation({
    mutationFn: () =>
      apiClient.post<Workspace>(`${workspaceEndpoint(id)}/archive`, {
        replacement_workspace_id: replacement || null,
      }),
    onSuccess: async () => {
      setArchiveOpen(false);
      await refresh();
    },
  });
  const restore = useMutation({
    mutationFn: () => apiClient.post<Workspace>(`${workspaceEndpoint(id)}/restore`, {}),
    onSuccess: refresh,
  });
  const alternatives = workspaces.filter((item) => item.id !== id);
  if (query.isPending) return <Loading label="Loading workspace" />;
  if (query.isError || !workspace) return <ErrorMessage error={query.error} />;
  const canManage = workspace.permissions.includes('lifecycle:write');
  return (
    <section className="space-y-4">
      <Link href="/dashboard/workspaces" className="text-sm text-primary hover:underline">
        All workspaces
      </Link>
      <div className={`${panelClass} space-y-4`}>
        <div>
          <h1 className="text-2xl font-semibold">{workspace.name}</h1>
          <p className="text-sm capitalize text-muted-foreground">
            {workspace.role} · {workspace.status} · {workspace.timezone}
          </p>
        </div>
        {workspace.description && <p>{workspace.description}</p>}
        <nav aria-label="Workspace pages" className="flex flex-wrap gap-2">
          {['settings', 'members', 'activity'].map((part) => (
            <Button key={part} asChild variant="outline">
              <Link className="capitalize" href={`${workspacePath(id)}/${part}`}>
                {part}
              </Link>
            </Button>
          ))}
        </nav>
        <ErrorMessage error={error ?? restore.error} />
        {workspace.status === 'active' && activeWorkspaceId !== id && (
          <Button
            disabled={loading}
            onClick={() => void switchWorkspace(id).catch(() => undefined)}
          >
            Set as active workspace
          </Button>
        )}
      </div>
      {canManage && (
        <div className={`${panelClass} space-y-3`}>
          <h2 className="font-semibold">Workspace lifecycle</h2>
          {workspace.status === 'archived' ? (
            <Button variant="outline" disabled={restore.isPending} onClick={() => restore.mutate()}>
              Restore workspace
            </Button>
          ) : (
            <Dialog open={archiveOpen} onOpenChange={setArchiveOpen}>
              <DialogTrigger asChild>
                <Button variant="destructive">Archive workspace</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogTitle>Archive {workspace.name}?</DialogTitle>
                <DialogDescription>
                  Archiving preserves workspace history and settings. The workspace will leave the
                  active switcher and settings will be read-only until an owner restores it.
                </DialogDescription>
                {alternatives.length === 0 ? (
                  <p className="text-sm">Create another workspace before archiving this one.</p>
                ) : (
                  <label className="grid gap-1 text-sm">
                    Replacement workspace
                    <select
                      className={fieldClass}
                      value={replacement}
                      onChange={(event) => setReplacement(event.target.value)}
                    >
                      <option value="">Choose automatically</option>
                      {alternatives.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <ErrorMessage error={archive.error} />
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setArchiveOpen(false)}>
                    Cancel
                  </Button>
                  <Button
                    variant="destructive"
                    disabled={archive.isPending || !alternatives.length}
                    onClick={() => archive.mutate()}
                  >
                    Confirm archive
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>
      )}
    </section>
  );
}
