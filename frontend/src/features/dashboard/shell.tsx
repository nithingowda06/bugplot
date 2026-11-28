'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import {
  Activity,
  BarChart3,
  Bug,
  Calendar,
  ChevronDown,
  CircleHelp,
  CreditCard,
  Folder,
  Layers,
  LayoutDashboard,
  ListChecks,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Plug,
  Plus,
  Settings,
  Users,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useAuth } from '@/hooks/use-auth';
import { NotificationBell } from '@/features/notifications/inbox';
import { SearchPalette } from '@/features/search/palette';
import {
  WorkspaceProvider,
  useSavePreferences,
  useUiPreferences,
  useWorkspace,
  workspacePath,
} from '@/features/workspaces/context';
import { ErrorMessage, fieldClass } from './ui';

export function WorkspaceSwitcher() {
  const workspace = useWorkspace();
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState('');
  const router = useRouter();
  const items = workspace.workspaces.filter((item) =>
    item.name.toLowerCase().includes(filter.toLowerCase())
  );
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className="max-w-[11rem] justify-between sm:max-w-64"
          disabled={workspace.loading}
        >
          <Layers className="mr-2 h-4 w-4 shrink-0 text-primary" />
          <span className="truncate">
            {workspace.activeWorkspace?.name ??
              (workspace.loading ? 'Loading…' : 'Select workspace')}
          </span>
          <ChevronDown className="ml-2 h-4 w-4 shrink-0" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-72 space-y-2">
        <input
          aria-label="Filter workspaces"
          placeholder="Find a workspace"
          className={fieldClass}
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        />
        <ErrorMessage error={workspace.error} />
        <div className="max-h-56 space-y-1 overflow-auto">
          {items.map((item) => (
            <Button
              key={item.id}
              variant="ghost"
              aria-current={item.id === workspace.activeWorkspaceId ? 'true' : undefined}
              className="h-auto w-full justify-start gap-2 py-2"
              disabled={workspace.loading}
              onClick={async () => {
                try {
                  await workspace.switchWorkspace(item.id);
                  setOpen(false);
                  router.push('/dashboard');
                } catch {
                  /* The context exposes the mutation error. */
                }
              }}
            >
              {item.avatar_url /* eslint-disable-next-line @next/next/no-img-element */ ? (
                <img
                  src={item.avatar_url}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-7 w-7 rounded object-cover"
                />
              ) : (
                <span className="rounded bg-primary/10 px-2 py-1 text-primary">
                  {item.name.slice(0, 2).toUpperCase()}
                </span>
              )}
              <span className="min-w-0 flex-1 truncate text-left">{item.name}</span>
              <span className="text-xs capitalize text-muted-foreground">
                {item.role}
                {item.id === workspace.activeWorkspaceId ? ' · Active' : ''}
              </span>
            </Button>
          ))}
          {items.length === 0 && (
            <p className="p-2 text-sm text-muted-foreground">No workspaces found.</p>
          )}
        </div>
        <Button asChild variant="secondary" className="w-full">
          <Link href="/dashboard/workspaces/new" onClick={() => setOpen(false)}>
            <Plus className="mr-2 h-4 w-4" />
            Create workspace
          </Link>
        </Button>
      </PopoverContent>
    </Popover>
  );
}

function Navigation({ collapsed = false, close }: { collapsed?: boolean; close?: () => void }) {
  const pathname = usePathname();
  const { activeWorkspaceId } = useWorkspace();
  const contextPath = activeWorkspaceId ? workspacePath(activeWorkspaceId) : undefined;
  const groups = [
    {
      name: 'Overview',
      items: [{ label: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' }],
    },
    {
      name: 'Testing',
      items: [
        { label: 'Projects', icon: Folder, href: '/dashboard/projects' },
        { label: 'Test Runs', icon: Zap },
        { label: 'Test Suites', icon: ListChecks },
        { label: 'Bugs', icon: Bug },
        { label: 'Reports', icon: BarChart3 },
        { label: 'Schedules', icon: Calendar },
      ],
    },
    {
      name: 'Workspace',
      items: [
        { label: 'Workspaces', icon: Layers, href: '/dashboard/workspaces' },
        {
          label: 'Team',
          icon: Users,
          href: contextPath && `${contextPath}/members`,
          reason: 'Select a workspace',
        },
        {
          label: 'Activity',
          icon: Activity,
          href: contextPath && `${contextPath}/activity`,
          reason: 'Select a workspace',
        },
        { label: 'Integrations', icon: Plug },
      ],
    },
    {
      name: 'Account',
      items: [
        { label: 'Settings', icon: Settings, href: '/dashboard/settings' },
        { label: 'Billing', icon: CreditCard },
        { label: 'Help and Documentation', icon: CircleHelp, href: '/docs' },
      ],
    },
  ];
  return (
    <nav aria-label="Dashboard navigation" className="space-y-4">
      {groups.map((group) => (
        <section key={group.name} aria-label={group.name}>
          <h2
            className={
              collapsed
                ? 'sr-only'
                : 'mb-1 px-2 text-xs font-medium uppercase tracking-wide text-muted-foreground'
            }
          >
            {group.name}
          </h2>
          {group.items.map(({ label, icon: Icon, href, reason }) => {
            const active =
              href &&
              (pathname === href ||
                (href === '/dashboard/settings' && pathname.startsWith(href + '/')));
            const classes = `flex min-h-9 items-center gap-3 rounded-md px-2 text-sm ${collapsed ? 'justify-center' : ''} ${active ? 'bg-primary/10 font-semibold text-primary' : 'text-muted-foreground'}`;
            const content = (
              <>
                <Icon className="h-4 w-4 shrink-0" aria-hidden />
                <span className={collapsed ? 'sr-only' : ''}>{label}</span>
              </>
            );
            return href ? (
              <Link
                key={label}
                href={href}
                onClick={close}
                title={collapsed ? label : undefined}
                aria-current={active ? 'page' : undefined}
                className={`${classes} hover:bg-muted hover:text-foreground`}
              >
                {content}
              </Link>
            ) : (
              <span
                key={label}
                aria-disabled="true"
                className={`${classes} opacity-60`}
                title={`${label} · ${reason ?? 'This module is not available yet'}`}
              >
                {content}
              </span>
            );
          })}
        </section>
      ))}
    </nav>
  );
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const { user, profile, signOut } = useAuth();
  const preferences = useUiPreferences();
  const save = useSavePreferences();
  const [drawer, setDrawer] = useState(false);
  const collapsed = preferences.data?.sidebar_collapsed ?? false;
  return (
    <div className="flex min-h-screen bg-background">
      <a
        href="#dashboard-main"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-background focus:p-3"
      >
        Skip to content
      </a>
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 overflow-y-auto border-r bg-card p-3 lg:block ${collapsed ? 'w-16' : 'w-56'}`}
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          {!collapsed && (
            <Link href="/dashboard" className="px-2 font-bold">
              BugPilot AI
            </Link>
          )}
          <Button
            size="icon"
            variant="ghost"
            disabled={!preferences.data || save.isPending}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={() => save.mutate({ sidebar_collapsed: !collapsed })}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </Button>
        </div>
        <ErrorMessage error={save.error} />
        <Navigation collapsed={collapsed} />
      </aside>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b bg-background/95 px-3 backdrop-blur sm:px-6">
          <Dialog open={drawer} onOpenChange={setDrawer}>
            <DialogTrigger asChild>
              <Button
                className="lg:hidden"
                variant="ghost"
                size="icon"
                aria-label="Open navigation"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </DialogTrigger>
            {drawer && (
              <DialogContent className="left-0 top-0 h-dvh w-[min(19rem,90vw)] max-w-none translate-x-0 translate-y-0 overflow-y-auto rounded-none">
                <DialogTitle>BugPilot AI</DialogTitle>
                <DialogDescription className="sr-only">Dashboard navigation</DialogDescription>
                <Navigation close={() => setDrawer(false)} />
              </DialogContent>
            )}
          </Dialog>
          <WorkspaceSwitcher />
          <div className="flex-1" />
          <SearchPalette />
          <NotificationBell />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                size="icon"
                variant="outline"
                className="rounded-full"
                aria-label="User profile menu"
              >
                {profile?.full_name?.slice(0, 2).toUpperCase() ??
                  user?.email?.[0].toUpperCase() ??
                  'U'}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link href="/dashboard/settings/profile">Profile settings</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/dashboard/settings/security">Security</Link>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => void signOut()}>Sign out</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <main id="dashboard-main" className="mx-auto max-w-screen-2xl p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

export function ProtectedDashboard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, profile, loading, error, refreshProfile } = useAuth();
  useEffect(() => {
    if (loading) return;
    if (!user) router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
    else if (profile && !profile.onboarding_completed) router.replace('/onboarding');
  }, [loading, pathname, profile, router, user]);
  if (user && !loading && !profile)
    return (
      <div className="p-6">
        <ErrorMessage error={error || new Error('Your profile could not be loaded.')} />
        <Button onClick={() => void refreshProfile()}>Retry</Button>
      </div>
    );
  if (loading || !user || !profile?.onboarding_completed)
    return (
      <p role="status" className="p-6">
        Loading dashboard…
      </p>
    );
  return (
    <WorkspaceProvider>
      <DashboardShell>{children}</DashboardShell>
    </WorkspaceProvider>
  );
}
