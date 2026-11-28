'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  Empty,
  ErrorMessage,
  Loading,
  Pagination,
  fieldClass,
  panelClass,
} from '@/features/dashboard/ui';
import { workspaceEndpoint, workspacePath, type PageData } from '@/features/workspaces/context';
import { apiClient } from '@/services/api-client';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface Member {
  id: string;
  name: string | null;
  email: string | null;
  avatar_url: string | null;
  role: string;
  status: string;
  joined_at: string | null;
}

interface Event {
  id: string;
  event_type: string;
  actor: string | null;
  created_at: string;
  metadata: { changed_fields?: string[]; operation?: string; role?: string };
}

const eventLabels: Record<string, string> = {
  'workspace.created': 'Workspace created',
  'workspace.updated': 'Workspace settings updated',
  'workspace.archived': 'Workspace archived',
  'workspace.restored': 'Workspace restored',
  'profile.updated': 'Profile updated',
  'onboarding.completed': 'Onboarding completed',
  'membership.changed': 'Workspace membership changed',
};

function PageTitle({ id, title }: { id: string; title: string }) {
  return (
    <header className="space-y-2">
      <Link href={workspacePath(id)} className="text-sm text-primary hover:underline">
        Back to workspace
      </Link>
      <h1 className="text-2xl font-semibold">{title}</h1>
    </header>
  );
}

export function MembersPage({ id }: { id: string }) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('name');
  const query = useQuery({
    queryKey: ['workspace', id, 'members', page, search, sort],
    queryFn: ({ signal }) =>
      apiClient.get<PageData<Member>>(
        `${workspaceEndpoint(id)}/members?` +
          new URLSearchParams({ q: search, sort, page: String(page) }),
        signal
      ),
  });
  return (
    <section className="space-y-4">
      <PageTitle id={id} title="Workspace members" />
      <div className="flex flex-wrap gap-2">
        <input
          aria-label="Search members"
          placeholder="Search members"
          className={`${fieldClass} max-w-xs`}
          value={search}
          maxLength={100}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
        />
        <select
          aria-label="Sort members"
          className={`${fieldClass} w-auto`}
          value={sort}
          onChange={(event) => {
            setSort(event.target.value);
            setPage(1);
          }}
        >
          <option value="name">Sort by name</option>
          <option value="role">Sort by role</option>
          <option value="joined">Sort by joined date</option>
        </select>
      </div>
      <ErrorMessage error={query.error} />
      {query.isPending && <Loading label="Loading members" />}
      {!query.isError && query.data?.items.length === 0 && <Empty>No matching members.</Empty>}
      {!query.isError && !!query.data?.items.length && (
        <div className={`${panelClass} overflow-x-auto`}>
          <table className="w-full text-left text-sm">
            <thead>
              <tr>
                {['Name', 'Email', 'Role', 'Status', 'Joined'].map((item) => (
                  <th className="px-2 pb-2" scope="col" key={item}>
                    {item}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {query.data.items.map((member) => (
                <tr key={member.id} className="border-t">
                  <td className="flex items-center gap-2 p-2 font-medium">
                    <Avatar className="h-7 w-7">
                      {member.avatar_url && (
                        <AvatarImage src={member.avatar_url} alt="" referrerPolicy="no-referrer" />
                      )}
                      <AvatarFallback aria-hidden>
                        {member.name?.slice(0, 2).toUpperCase() ?? '•'}
                      </AvatarFallback>
                    </Avatar>
                    {member.name || 'Workspace member'}
                  </td>
                  <td className="whitespace-nowrap p-2">{member.email ?? '—'}</td>
                  <td className="p-2 capitalize">{member.role}</td>
                  <td className="p-2 capitalize">{member.status}</td>
                  <td className="whitespace-nowrap p-2">
                    {member.joined_at ? new Date(member.joined_at).toLocaleDateString() : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {!query.isError && query.data && (
        <Pagination page={page} hasMore={query.data.has_more} setPage={setPage} />
      )}
    </section>
  );
}

export function ActivityPage({ id }: { id: string }) {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ q: '', event: '', start: '', end: '' });
  const valid = !filters.start || !filters.end || filters.start <= filters.end;
  const params = new URLSearchParams({ page: String(page) });
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.set(key, value);
  });
  const query = useQuery({
    queryKey: ['workspace', id, 'activity', page, filters],
    enabled: valid,
    queryFn: ({ signal }) =>
      apiClient.get<PageData<Event>>(`${workspaceEndpoint(id)}/activity?${params}`, signal),
  });
  const change = (key: keyof typeof filters, value: string) => {
    setFilters({ ...filters, [key]: value });
    setPage(1);
  };
  return (
    <section className="space-y-4">
      <PageTitle id={id} title="Workspace activity" />
      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
        <label className="text-sm">
          Search
          <input
            className={fieldClass}
            maxLength={100}
            placeholder="Search events and actors"
            value={filters.q}
            onChange={(e) => change('q', e.target.value)}
          />
        </label>
        <label className="text-sm">
          Event
          <select
            className={fieldClass}
            value={filters.event}
            onChange={(e) => change('event', e.target.value)}
          >
            <option value="">All events</option>
            {Object.entries(eventLabels).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          From
          <input
            className={fieldClass}
            type="date"
            value={filters.start}
            onChange={(e) => change('start', e.target.value)}
          />
        </label>
        <label className="text-sm">
          To
          <input
            className={fieldClass}
            type="date"
            value={filters.end}
            onChange={(e) => change('end', e.target.value)}
          />
        </label>
      </div>
      {!valid && (
        <p role="alert" className="text-sm text-destructive">
          The end date must be on or after the start date.
        </p>
      )}
      <ErrorMessage error={query.error} />
      {valid && query.isPending && <Loading label="Loading activity" />}
      {valid && !query.isError && query.data?.items.length === 0 && (
        <Empty>No events match these filters.</Empty>
      )}
      {valid &&
        !query.isError &&
        query.data?.items.map((entry) => (
          <article key={entry.id} className={panelClass}>
            <h2 className="font-medium">{eventLabels[entry.event_type] ?? entry.event_type}</h2>
            <p className="text-sm text-muted-foreground">
              {entry.actor ?? 'Unknown actor'} ·{' '}
              <time dateTime={entry.created_at}>{new Date(entry.created_at).toLocaleString()}</time>
            </p>
            {entry.metadata.operation && (
              <p className="text-sm capitalize">
                {entry.metadata.operation} · {entry.metadata.role}
              </p>
            )}
            {!!entry.metadata.changed_fields?.length && (
              <p className="text-sm">
                Changed{' '}
                {entry.metadata.changed_fields
                  .map((field) => field.replaceAll('_', ' '))
                  .join(', ')}
              </p>
            )}
          </article>
        ))}
      {valid && !query.isError && query.data && (
        <Pagination page={page} hasMore={query.data.has_more} setPage={setPage} />
      )}
    </section>
  );
}
