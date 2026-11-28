'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  BarChart3,
  Bug,
  Check,
  CircleAlert,
  Globe,
  Info,
  ListChecks,
  Plus,
  ShieldAlert,
  X,
  Zap,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip as HelpTooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useAuth } from '@/hooks/use-auth';
import { apiClient } from '@/services/api-client';
import {
  useSavePreferences,
  useUiPreferences,
  useWorkspace,
  type Workspace,
} from '@/features/workspaces/context';
import { Empty, ErrorMessage, fieldClass, panelClass } from './ui';

import { WebsiteDraftCard } from '@/features/projects/list';

const metrics = [
  ['total_websites', 'Total websites', Globe, 'Websites registered in this workspace.'],
  ['active_websites', 'Active websites', Activity, 'Registered websites currently active.'],
  ['archived_projects', 'Archived projects', Globe, 'Projects retained in the workspace archive.'],
  [
    'verified_projects',
    'Verified projects',
    Globe,
    'Active projects with all active environments verified.',
  ],
  [
    'pending_projects',
    'Awaiting verification',
    Globe,
    'Active projects with an environment awaiting successful verification.',
  ],
  ['total_test_runs', 'Total test runs', Zap, 'Test runs started during the selected period.'],
  ['passed_tests', 'Passed tests', Check, 'Individual test results that passed.'],
  ['failed_tests', 'Failed tests', X, 'Individual test results that failed.'],
  ['open_bugs', 'Open bugs', Bug, 'Detected issues that are still open.'],
  ['critical_bugs', 'Critical bugs', ShieldAlert, 'Open issues classified as critical.'],
  [
    'average_quality',
    'Average quality score',
    BarChart3,
    'Mean quality score across scored websites.',
  ],
] as const;

const charts = [
  [
    'test_executions',
    'Test execution trends',
    'Execution history will appear after automated tests run.',
  ],
  [
    'bug_severity',
    'Bug severity distribution',
    'Severity data will appear after bugs are tracked.',
  ],
  ['quality', 'Website quality trends', 'Quality trends will appear when websites have scores.'],
  [
    'success_rate',
    'Test success rate',
    'Success rates will appear after test results are available.',
  ],
  [
    'website_activity',
    'Website activity',
    'Website activity will appear after projects are added.',
  ],
] as const;

interface Project {
  id: string;
  name: string;
  url: string;
  environment: string;
  verification: string;
  latest_status: string;
  last_activity: string;
  href: string;
}
interface TestRun {
  id: string;
  project: string;
  status: string;
  type: string;
  started_at: string;
  duration: string;
  passed: number;
  failed: number;
}
interface BugRow {
  id: string;
  title: string;
  project: string;
  severity: string;
  status: string;
  detected_at: string;
}
interface Point {
  label: string;
  value: number;
}
interface Overview {
  workspace: Workspace | null;
  metrics: Record<(typeof metrics)[number][0], { value: number | null; previous: number | null }>;
  series: Record<(typeof charts)[number][0], Point[]>;
  projects: Project[];
  test_runs: TestRun[];
  bugs: BugRow[];
}

const checklist = [
  ['account_created', 'Create an account', '/dashboard/settings/profile'],
  ['email_verified', 'Verify email', '/dashboard/settings/security'],
  ['onboarding_completed', 'Complete onboarding', '/onboarding'],
  ['workspace_created', 'Create a workspace', '/dashboard/workspaces'],
  ['website_added', 'Add your first website', '/dashboard/projects'],
  ['website_verified', 'Verify website ownership', '/dashboard/projects'],
  ['suite_configured', 'Configure your first test suite'],
  ['test_run', 'Run your first automated test'],
  ['report_reviewed', 'Review your first QA report'],
] as const;

function Checklist() {
  const prefs = useUiPreferences();
  const save = useSavePreferences();
  const query = useQuery({
    queryKey: ['getting-started'],
    queryFn: () => apiClient.get<Record<string, boolean>>('/dashboard/getting-started'),
  });
  const count = checklist.filter(([key]) => query.data?.[key]).length;
  const percent = Math.round((count / checklist.length) * 100);
  return (
    <section className={panelClass}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-semibold">
          <ListChecks className="h-5 w-5 text-primary" />
          Getting started
        </h2>
        <Button
          variant="ghost"
          size="sm"
          disabled={!prefs.data || save.isPending}
          onClick={() =>
            save.mutate({ getting_started_dismissed: !prefs.data?.getting_started_dismissed })
          }
        >
          {prefs.data?.getting_started_dismissed ? 'Restore checklist' : 'Dismiss'}
        </Button>
      </div>
      <ErrorMessage error={save.error ?? prefs.error ?? query.error} />
      {!prefs.data?.getting_started_dismissed && (
        <div className="mt-3 space-y-3">
          {query.isPending && <Skeleton className="h-20" />}
          {query.data && (
            <>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>
                  {count} of {checklist.length} complete
                </span>
                <span>{percent}%</span>
              </div>
              <progress
                className="h-2 w-full accent-primary"
                aria-label="Setup progress"
                max={100}
                value={percent}
              />
              <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {checklist.map(([key, label, href]) => (
                  <li key={key} className="flex items-center gap-2 text-sm">
                    {query.data[key] ? (
                      <Check className="h-4 w-4 shrink-0 text-primary" aria-label="Complete" />
                    ) : (
                      <span
                        className="h-3 w-3 shrink-0 rounded-full border border-muted-foreground"
                        aria-label="Incomplete"
                      />
                    )}
                    {href && key !== 'onboarding_completed' ? (
                      <Link href={href} className="hover:underline">
                        {label}
                      </Link>
                    ) : (
                      <span className={!href ? 'text-muted-foreground' : ''}>{label}</span>
                    )}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </section>
  );
}

export function DashboardChart({
  title,
  points,
  empty,
  bars,
}: {
  title: string;
  points: Point[];
  empty: string;
  bars?: boolean;
}) {
  return (
    <section className={panelClass}>
      <h2 className="mb-3 font-semibold">{title}</h2>
      {points.length ? (
        <div className="h-48" role="img" aria-label={title}>
          <ResponsiveContainer>
            {bars ? (
              <BarChart data={points}>
                <CartesianGrid stroke="hsl(var(--border))" />
                <XAxis dataKey="label" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="hsl(var(--primary))" />
              </BarChart>
            ) : (
              <LineChart data={points}>
                <CartesianGrid stroke="hsl(var(--border))" />
                <XAxis dataKey="label" />
                <YAxis />
                <Tooltip />
                <Line dataKey="value" stroke="hsl(var(--primary))" />
              </LineChart>
            )}
          </ResponsiveContainer>
        </div>
      ) : (
        <Empty>{empty}</Empty>
      )}
    </section>
  );
}

export function RecentTable({
  title,
  headings,
  rows,
  empty,
}: {
  title: string;
  headings: string[];
  rows: { id: string; cells: ReactNode[] }[];
  empty: string;
}) {
  return (
    <section className={panelClass}>
      <h2 className="mb-3 font-semibold">{title}</h2>
      {rows.length ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr>
                {headings.map((heading) => (
                  <th key={heading} scope="col" className="whitespace-nowrap p-2">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(({ id, cells }) => (
                <tr key={id} className="border-t">
                  {cells.map((cell, index) => (
                    <td className="whitespace-nowrap p-2" key={headings[index]}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty>{empty}</Empty>
      )}
    </section>
  );
}

function dateInput(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function DashboardOverview() {
  const { profile, user } = useAuth();
  const { activeWorkspace, activeWorkspaceId, loading, error, refresh } = useWorkspace();
  const [range, setRange] = useState('30');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const now = new Date();
  const first = new Date(now);
  first.setDate(now.getDate() - Number(range) + 1);
  const from = range === 'custom' ? start : dateInput(first);
  const to = range === 'custom' ? end : dateInput(now);
  const valid = !!from && !!to && from <= to;
  const query = useQuery({
    queryKey: ['workspace', activeWorkspaceId, 'overview', from, to],
    enabled: !!activeWorkspaceId && valid,
    queryFn: ({ signal }) =>
      apiClient.get<Overview>(
        `/dashboard/overview?workspace_id=${activeWorkspaceId}&start=${from}&end=${to}`,
        signal
      ),
  });
  const data = query.isError || !activeWorkspaceId || !valid ? undefined : query.data;
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">
            {activeWorkspace?.name ?? 'Dashboard'} ·{' '}
            {now.toLocaleDateString(undefined, { dateStyle: 'long' })}
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">
            Welcome, {profile?.full_name?.split(' ')[0] ?? user?.email?.split('@')[0] ?? 'there'}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {activeWorkspace?.permissions.includes('project:write') && (
            <Button asChild variant="outline">
              <Link href="/dashboard/projects/new">
                <Plus className="mr-2 h-4 w-4" />
                Add Website
              </Link>
            </Button>
          )}
          <HelpTooltip>
            <TooltipTrigger asChild>
              <span tabIndex={0}>
                <Button disabled>
                  <Zap className="mr-2 h-4 w-4" />
                  New Test Run
                </Button>
              </span>
            </TooltipTrigger>
            <TooltipContent>Automated testing is currently unavailable.</TooltipContent>
          </HelpTooltip>
        </div>
      </header>
      <ErrorMessage error={error ?? query.error} />
      {(error || query.error) && (
        <Button variant="outline" onClick={() => void refresh()}>
          Retry
        </Button>
      )}
      {!loading && !error && !activeWorkspace && (
        <section className={panelClass}>
          <p className="mb-3">Create a workspace to get started.</p>
          <Button asChild>
            <Link href="/dashboard/workspaces/new">Create workspace</Link>
          </Button>
        </section>
      )}
      <WebsiteDraftCard />
      <Checklist />
      {(activeWorkspace || loading) && (
        <>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-xl font-semibold">Workspace overview</h2>
            <div className="flex flex-wrap gap-2">
              <select
                aria-label="Date range"
                className={`${fieldClass} w-auto`}
                value={range}
                onChange={(event) => setRange(event.target.value)}
              >
                <option value="7">Last 7 days</option>
                <option value="30">Last 30 days</option>
                <option value="90">Last 90 days</option>
                <option value="custom">Custom range</option>
              </select>
              {range === 'custom' && (
                <>
                  <input
                    aria-label="Start date"
                    className={`${fieldClass} w-auto`}
                    type="date"
                    value={start}
                    onChange={(event) => setStart(event.target.value)}
                  />
                  <input
                    aria-label="End date"
                    className={`${fieldClass} w-auto`}
                    type="date"
                    value={end}
                    onChange={(event) => setEnd(event.target.value)}
                  />
                </>
              )}
            </div>
          </div>
          {!valid && <Empty>Choose a start date and an end date on or after it.</Empty>}
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {metrics.map(([key, label, Icon, description]) => {
              const metric = data?.metrics[key];
              return (
                <section className={panelClass} key={key}>
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <Icon className="h-4 w-4 shrink-0 text-primary" />
                    {label}
                    <HelpTooltip>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          className="ml-auto text-muted-foreground"
                          aria-label={`About ${label}`}
                        >
                          <Info className="h-4 w-4" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent>{description}</TooltipContent>
                    </HelpTooltip>
                  </div>
                  <div className="mt-3">
                    {loading || (valid && query.isPending) ? (
                      <Skeleton className="h-6 w-24" />
                    ) : query.error ? (
                      <p className="flex items-center gap-1 text-sm text-destructive">
                        <CircleAlert className="h-4 w-4" />
                        Couldn’t load
                      </p>
                    ) : (
                      <p className="text-xl font-semibold">
                        {metric?.value?.toLocaleString() ?? 'Not available'}
                      </p>
                    )}
                    {metric?.previous != null && (
                      <p className="text-xs text-muted-foreground">
                        Previous period {metric.previous.toLocaleString()}
                      </p>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
          {data && (
            <>
              <div className="grid gap-4 lg:grid-cols-2">
                {charts.map(([key, title, empty]) => (
                  <DashboardChart
                    key={key}
                    title={title}
                    points={data.series[key]}
                    empty={empty}
                    bars={key === 'bug_severity'}
                  />
                ))}
              </div>
              <RecentTable
                title="Recent projects"
                headings={[
                  'Project',
                  'Website',
                  'Environment',
                  'Verification',
                  'Latest test',
                  'Last activity',
                  'Action',
                ]}
                rows={data.projects.map((item) => ({
                  id: item.id,
                  cells: [
                    item.name,
                    item.url,
                    item.environment,
                    item.verification,
                    item.latest_status,
                    item.last_activity,
                    <Link key="view" href={item.href}>
                      View Project
                    </Link>,
                  ],
                }))}
                empty="No projects in this workspace yet."
              />
              <RecentTable
                title="Recent test runs"
                headings={[
                  'Run ID',
                  'Project',
                  'Status',
                  'Type',
                  'Start time',
                  'Duration',
                  'Passed',
                  'Failed',
                ]}
                rows={data.test_runs.map((item) => ({
                  id: item.id,
                  cells: [
                    item.id,
                    item.project,
                    item.status,
                    item.type,
                    item.started_at,
                    item.duration,
                    item.passed,
                    item.failed,
                  ],
                }))}
                empty="Automated test runs will appear here when testing becomes available."
              />
              <RecentTable
                title="Recent bugs"
                headings={['Bug', 'Project', 'Severity', 'Status', 'Detected']}
                rows={data.bugs.map((item) => ({
                  id: item.id,
                  cells: [item.title, item.project, item.severity, item.status, item.detected_at],
                }))}
                empty="Detected bugs will appear here when bug tracking becomes available."
              />
            </>
          )}
        </>
      )}
    </div>
  );
}
