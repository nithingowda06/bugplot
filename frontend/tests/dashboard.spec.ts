import { expect, test, type Page } from '@playwright/test';

const first = 'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa';
const second = 'bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb';
const user = {
  id: 'cccccccc-cccc-4ccc-accc-cccccccccccc',
  email: 'sam@example.com',
  email_confirmed_at: '2025-01-01T00:00:00Z',
  app_metadata: {},
  user_metadata: {},
};
const profile = {
  ...user,
  full_name: 'Sam Reader',
  onboarding_completed: true,
  account_status: 'active',
};

function workspace(id: string, name: string, role = 'owner') {
  return {
    id,
    name,
    role,
    status: 'active',
    timezone: 'UTC',
    default_testing_preferences: {},
    permissions: role === 'owner' ? ['read', 'settings:write', 'lifecycle:write'] : ['read'],
  };
}

async function stub(
  page: Page,
  opts: { viewer?: boolean; failNext?: boolean; delay?: number } = {}
) {
  let failNext = opts.failNext;
  const workspaces = [
    workspace(first, 'North Studio', opts.viewer ? 'viewer' : 'owner'),
    workspace(second, 'South Studio'),
  ];
  const seen: string[] = [];
  const prefs = {
    active_workspace_id: first,
    default_workspace_id: null,
    theme: 'light',
    timezone: 'UTC',
    sidebar_collapsed: false,
    getting_started_dismissed: false,
    notification_preferences: { workspace_updates: true, onboarding_updates: true },
  };
  let unread = 1;
  const session = {
    access_token: 'fixture-token',
    refresh_token: 'fixture-refresh',
    user,
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    token_type: 'bearer',
  };
  await page.context().addCookies([
    {
      name: 'sb-example-auth-token',
      url: 'http://localhost:3104',
      value: 'base64-' + Buffer.from(JSON.stringify(session)).toString('base64url'),
    },
  ]);
  await page.route('https://example.supabase.co/**', async (route) => {
    const url = new URL(route.request().url());
    await route.fulfill({
      json: url.pathname.includes('/rest/') ? profile : user,
      headers: { 'access-control-allow-origin': '*' },
    });
  });
  await page.route('http://localhost:8000/api/v1/**', async (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname.replace('/api/v1', '');
    const method = route.request().method();
    const cors = {
      'access-control-allow-origin': '*',
      'access-control-allow-headers': 'authorization,content-type',
      'access-control-allow-methods': 'GET,POST,PATCH,OPTIONS',
    };
    const reply = (json: unknown, status = 200) => route.fulfill({ json, status, headers: cors });
    if (method === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    if (path === '/users/me/ui-preferences') {
      if (method === 'PATCH') Object.assign(prefs, route.request().postDataJSON());
      return reply(prefs);
    }
    if (path === '/users/me/preferences')
      return reply({ test_types: [], browsers: [], viewports: [] });
    if (path === '/workspaces') {
      if (method === 'POST') {
        const created = workspace(
          'dddddddd-dddd-4ddd-addd-dddddddddddd',
          route.request().postDataJSON().name
        );
        workspaces.push(created);
        return reply(created, 201);
      }
      return reply(workspaces);
    }
    if (path.startsWith('/workspaces/')) {
      const [, , id, action] = path.split('/');
      const value = workspaces.find((item) => item.id === id);
      if (!value) return reply({ error: { message: 'Workspace not found' } }, 404);
      if (action === 'switch') {
        await new Promise((resolve) => setTimeout(resolve, 350));
        prefs.active_workspace_id = id;
      }
      if (method === 'PATCH') Object.assign(value, route.request().postDataJSON());
      return reply(value);
    }
    if (path === '/dashboard/overview') {
      const id = url.searchParams.get('workspace_id') ?? '';
      seen.push(id);
      if (opts.delay) await new Promise((resolve) => setTimeout(resolve, opts.delay));
      if (failNext) {
        failNext = false;
        return reply({ error: { message: 'Dashboard data unavailable' } }, 503);
      }
      return reply({
        workspace: workspaces.find((item) => item.id === id),
        metrics: {},
        projects: [],
        test_runs: [],
        bugs: [],
        series: {
          test_executions: [],
          bug_severity: [],
          quality: [],
          success_rate: [],
          website_activity: [],
        },
      });
    }
    if (path === '/dashboard/getting-started')
      return reply({ account_created: true, onboarding_completed: true, workspace_created: true });
    if (path === '/notifications/unread-count') return reply({ count: unread });
    if (path === '/notifications')
      return reply({
        items: [
          {
            id: first,
            title: 'Welcome to BugPilot AI',
            message: 'Your account has been created.',
            created_at: '2025-01-01T00:00:00Z',
            read_at: unread ? null : '2025-01-01T00:00:00Z',
          },
        ],
        page: 1,
        has_more: false,
      });
    if (path.includes('/notifications/') && method !== 'GET') {
      unread = 0;
      return reply({ success: true });
    }
    if (path === '/search') {
      const term = url.searchParams.get('q')?.toLowerCase() ?? '';
      return reply({
        items: workspaces
          .filter((item) => item.name.toLowerCase().includes(term))
          .map((item) => ({
            label: item.name,
            href: `/dashboard/workspaces/${item.id}`,
            type: 'workspace',
          })),
      });
    }
    return reply({ error: { message: 'Unexpected fixture request' } }, 404);
  });
  return { seen };
}

test('dashboard loading, unavailable metrics, empty states, and request recovery', async ({
  page,
}) => {
  await stub(page, { failNext: true, delay: 650 });
  await page.goto('/dashboard');
  await expect(page.getByRole('heading', { name: 'Welcome, Sam' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Workspace overview' })).toBeVisible();
  await expect(page.getByText('Dashboard data unavailable')).toBeVisible();
  await page.getByRole('button', { name: 'Retry' }).click();
  await expect(page.getByText('Not available', { exact: true })).toHaveCount(8);
  await expect(
    page.getByText('Projects will appear here when website management becomes available.')
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'New Test Run' })).toBeDisabled();
  await page.getByRole('button', { name: 'Dismiss', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Restore checklist' })).toBeVisible();
});

test('workspace switching refreshes scoped queries and hides old data while pending', async ({
  page,
}) => {
  const { seen } = await stub(page);
  await page.goto('/dashboard');
  await expect(page.getByText('Not available', { exact: true })).toHaveCount(8);
  await page.getByRole('button', { name: 'North Studio' }).click();
  await page.getByRole('button', { name: /South Studio/ }).click();
  await expect(page.getByRole('button', { name: 'South Studio', exact: true })).toBeVisible();
  await expect(page.getByText('Not available', { exact: true })).toHaveCount(8);
  await page.getByRole('button', { name: 'South Studio', exact: true }).click();
  await page.getByRole('button', { name: /North Studio/ }).click();
  await expect.poll(() => seen.filter((id) => id === first).length).toBeGreaterThan(1);
  expect(seen).toContain(second);
});

test('workspace creation and settings save, viewer controls are read-only', async ({ page }) => {
  await stub(page, { viewer: true });
  await page.goto(`/dashboard/workspaces/${first}/settings`);
  await expect(page.getByLabel('Workspace name')).toBeDisabled();
  await page.goto('/dashboard/workspaces/new');
  await page.getByLabel('Workspace name').fill('Release Engineering');
  await page.getByRole('button', { name: 'Create workspace', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Release Engineering' })).toBeVisible();
  await page.getByRole('link', { name: 'settings', exact: true }).last().click();
  await page.getByLabel('Workspace name').fill('Release Quality');
  await expect(page.getByText('Unsaved changes')).toBeVisible();
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('Workspace saved.')).toBeVisible();
  await page.getByRole('link', { name: 'Back to workspace' }).click();
  await expect(page.getByRole('heading', { name: 'Release Quality' })).toBeVisible();
});

test('notification center, keyboard search, mobile navigation and theme', async ({ page }) => {
  await stub(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/dashboard');
  await expect(page.locator('html')).toHaveClass('light');
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await expect(page.getByRole('dialog', { name: 'BugPilot AI' })).toBeVisible();
  await page.getByRole('dialog').getByRole('link', { name: 'Settings', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.getByRole('link', { name: 'preferences', exact: true }).click();
  await page.getByLabel('Theme').selectOption('dark');
  await page.getByRole('button', { name: 'Save changes' }).first().click();
  await expect(page.locator('html')).toHaveClass('dark');
  await page.getByRole('button', { name: 'Notifications, 1 unread' }).click();
  await expect(page.getByText('Welcome to BugPilot AI')).toBeVisible();
  await page.getByRole('button', { name: 'Mark read', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Notifications, 0 unread' })).toBeVisible();
  await page.keyboard.press('Escape');
  await page.keyboard.press('Control+k');
  await page.getByRole('combobox', { name: 'Search navigation and workspaces' }).fill('South');
  await expect(page.getByRole('option', { name: /South Studio/ })).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'South Studio' })).toBeVisible();
});
