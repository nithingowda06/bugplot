'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Bell } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Empty, ErrorMessage, Loading, Pagination, panelClass } from '@/features/dashboard/ui';
import type { PageData } from '@/features/workspaces/context';
import { apiClient } from '@/services/api-client';

interface Notification {
  id: string;
  title: string;
  message: string;
  action_url: string | null;
  created_at: string;
  read_at: string | null;
}

function Inbox({ compact = false }: { compact?: boolean }) {
  const [page, setPage] = useState(1);
  const limit = compact ? 5 : 20;
  const cache = useQueryClient();
  const query = useQuery({
    queryKey: ['notifications', page, limit],
    queryFn: () =>
      apiClient.get<PageData<Notification>>(`/notifications?page=${page}&limit=${limit}`),
  });
  const read = useMutation({
    mutationFn: (id?: string) =>
      id
        ? apiClient.patch(`/notifications/${id}/read`, {})
        : apiClient.post('/notifications/read-all', {}),
    onSuccess: () => cache.invalidateQueries({ queryKey: ['notifications'] }),
  });
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">Inbox</h2>
        <Button
          variant="ghost"
          size="sm"
          disabled={read.isPending || query.isPending}
          onClick={() => read.mutate(undefined)}
        >
          Mark all as read
        </Button>
      </div>
      <ErrorMessage error={query.error ?? read.error} />
      {query.isPending && <Loading label="Loading notifications" />}
      {query.data?.items.length === 0 && <Empty>You’re all caught up.</Empty>}
      {query.data?.items.map((item) => (
        <article
          key={item.id}
          className={`rounded-lg border p-3 ${item.read_at ? '' : 'bg-primary/5'}`}
        >
          <div className="flex items-start justify-between gap-2">
            {item.action_url?.startsWith('/dashboard') ? (
              <Link className="font-medium hover:underline" href={item.action_url}>
                {item.title}
              </Link>
            ) : (
              <p className="font-medium">{item.title}</p>
            )}
            {!item.read_at && (
              <Button
                size="sm"
                variant="ghost"
                disabled={read.isPending}
                onClick={() => read.mutate(item.id)}
              >
                Mark read
              </Button>
            )}
          </div>
          <p className="text-sm text-muted-foreground">{item.message}</p>
          <time dateTime={item.created_at} className="text-xs text-muted-foreground">
            {new Date(item.created_at).toLocaleString()}
          </time>
        </article>
      ))}
      {compact ? (
        <Link
          href="/dashboard/notifications"
          className="inline-block text-sm text-primary hover:underline"
        >
          View all notifications
        </Link>
      ) : (
        query.data && <Pagination page={page} hasMore={query.data.has_more} setPage={setPage} />
      )}
    </div>
  );
}

export function NotificationBell() {
  const query = useQuery({
    queryKey: ['notifications', 'count'],
    queryFn: () => apiClient.get<{ count: number }>('/notifications/unread-count'),
    refetchInterval: 60_000,
  });
  const count = query.data?.count ?? 0;
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label={`Notifications, ${count} unread`}
        >
          <Bell className="h-5 w-5" />
          {count > 0 && (
            <span className="absolute right-0 top-0 rounded-full bg-primary px-1 text-[10px] text-primary-foreground">
              {count > 99 ? '99+' : count}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="max-h-[70vh] w-[min(23rem,90vw)] overflow-y-auto">
        <Inbox compact />
      </PopoverContent>
    </Popover>
  );
}

export function NotificationsPage() {
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold">Notifications</h1>
      <Link
        className="text-sm text-primary hover:underline"
        href="/dashboard/settings/notifications"
      >
        Notification preferences
      </Link>
      <div className={panelClass}>
        <Inbox />
      </div>
    </section>
  );
}
