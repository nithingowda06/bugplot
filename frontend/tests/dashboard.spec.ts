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
    permissions:
      role === 'owner'
        ? [
            'read',
            'settings:write',
            'lifecycle:write',
            'project:write',
            'project:archive',
            'verification:write',
          ]
        : ['read'],
  };
}

async function stub(
  page: Page,
  opts: { viewer?: boolean; failNext?: boolean; delay?: number; draft?: boolean } = {}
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
  let websiteDraft = opts.draft
    ? {
        name: 'Release Portal',
        url: 'https://example.com/',
        description: 'Saved onboarding website',
      }
    : null;
  const projectId = 'eeeeeeee-eeee-4eee-aeee-eeeeeeeeeeee';
  const project = {
    id: projectId,
    name: 'Release Portal',
    workspace_id: first,
    website_url: 'https://example.com/',
    description: '',
    application_type: 'other',
    tags: [],
    avatar_url: null,
    environment_count: 1,
    status: 'active',
    verification_status: 'unverified',
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
    authorization_declared_at: '2025-01-01T00:00:00Z',
    authorization_terms_version: 'step-5',
  };
  const environments = [
    {
      id: 'primary',
      name: 'Production',
      base_url: project.website_url,
      environment_type: 'production',
      is_default: true,
      status: 'active',
      verification_status: 'unverified',
    },
  ];
  const testing = { max_pages: 25, max_duration_seconds: 300, browsers: ['chromium'] };
  const scope = {
    allowed_origins: ['https://example.com'],
    included_paths: ['/'],
    excluded_paths: ['/logout'],
  };
  let authorized = false;
  let verificationStatus = 'unverified';
  let activeChallenge: {
    id: string;
    verification_method: string;
    expires_at: string;
    status: string;
  } | null = null;
  let verificationAttempts = 0;
  const verificationHistory: {
    id: string;
    verification_method: string;
    status: string;
    created_at: string;
    safe_error_message: string | null;
  }[] = [];
  let hasProject = false;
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
    if (path === '/onboarding/website-draft') return reply({ draft: websiteDraft });
    if (path.endsWith('/projects') || path === '/onboarding/website-draft/convert') {
      if (method === 'POST') {
        const data = route.request().postDataJSON();
        expect(data.authorization_confirmed).toBe(true);
        expect(data.creation_key).toBeTruthy();
        if (path.includes('convert')) {
          expect(data.workspace_id).toBe(first);
          websiteDraft = null;
        }
        Object.assign(project, { name: data.name, website_url: data.website_url, tags: data.tags });
        hasProject = true;
        return reply(project, 201);
      }
      const matching =
        hasProject &&
        path.includes(first) &&
        project.name.toLowerCase().includes((url.searchParams.get('q') ?? '').toLowerCase());
      return reply({
        items: matching ? [project] : [],
        page: Number(url.searchParams.get('page') || 1),
        has_more: matching && !url.searchParams.has('page'),
        summary: {
          total: matching ? 1 : 0,
          active: matching ? 1 : 0,
          pending: matching ? 1 : 0,
          archived: 0,
          verified: 0,
        },
      });
    }
    if (path.startsWith('/projects/')) {
      const resource = path.split('/').slice(3).join('/');
      if (resource.startsWith('environments/primary/')) {
        const action = resource.slice('environments/primary/'.length);
        if (action === 'verification')
          return reply({
            environment_name: 'Production',
            project_name: project.name,
            base_url: project.website_url,
            normalized_origin: 'https://example.com',
            status: verificationStatus,
            authorized,
            authorized_at: authorized ? '2025-01-01T00:00:00Z' : null,
            authorization_terms_version: 'step-6',
            verification_expires_at:
              verificationStatus === 'verified' ? '2030-01-01T00:00:00Z' : null,
            available_methods: ['dns', 'meta', 'file'],
            active_challenge: activeChallenge,
            eligibility: {
              eligible: verificationStatus === 'verified',
              reasons: ['verification_required'],
            },
          });
        if (action === 'authorization') {
          authorized = true;
          return reply({ authorized });
        }
        if (action === 'authorization/revoke') {
          authorized = false;
          verificationStatus = 'revoked';
          activeChallenge = null;
          return reply({ authorized });
        }
        if (action === 'verification/challenges') {
          const method = route.request().postDataJSON().method;
          verificationStatus = 'pending';
          activeChallenge = {
            id: 'challenge-id',
            verification_method: method,
            expires_at: '2030-01-01T00:00:00Z',
            status: 'pending',
          };
          const proof =
            method === 'dns'
              ? {
                  record_name: '_bugpilot-verification.example.com',
                  value: 'bugpilot-verification=dns-proof',
                }
              : method === 'meta'
                ? {
                    url: 'https://example.com/',
                    value: '<meta name="bugpilot-verification" content="meta-proof">',
                  }
                : {
                    url: 'https://example.com/.well-known/bugpilot-verification.txt',
                    filename: 'bugpilot-verification.txt',
                    value: 'bugpilot-verification=file-proof',
                  };
          return reply({ ...activeChallenge, proof }, 201);
        }
        if (action === 'verification/challenges/challenge-id/verify') {
          verificationAttempts++;
          verificationStatus = verificationAttempts === 1 ? 'failed' : 'verified';
          const message = verificationStatus === 'failed' ? 'The proof did not match.' : null;
          if (activeChallenge && verificationStatus === 'verified')
            activeChallenge.status = 'verified';
          verificationHistory.unshift({
            id: String(verificationAttempts),
            verification_method: activeChallenge?.verification_method ?? 'dns',
            status: verificationStatus,
            created_at: '2025-01-01T00:00:00Z',
            safe_error_message: message,
          });
          return reply({ status: verificationStatus, message });
        }
        if (action === 'verification/revoke') {
          verificationStatus = 'revoked';
          activeChallenge = null;
          return reply({ status: verificationStatus });
        }
        if (action === 'verification/history')
          return reply({ items: verificationHistory, page: 1, has_more: false });
      }
      if (resource === 'environments/primary') return reply(environments[0]);
      if (resource === 'overview')
        return reply({ project, environments, activity: [], testing_preferences: testing });
      if (resource === 'environments') {
        if (method === 'POST') {
          const row = {
            ...route.request().postDataJSON(),
            id: 'preview',
            status: 'active',
            is_default: false,
            verification_status: 'unverified',
          };
          environments.push(row);
          project.environment_count = environments.length;
          return reply(row, 201);
        }
        return reply({ items: environments, page: 1, has_more: false });
      }
      if (
        resource === 'testing-preferences' ||
        resource === 'scope' ||
        resource === 'notification-preferences'
      ) {
        const data =
          resource === 'testing-preferences' ? testing : resource === 'scope' ? scope : {};
        if (method === 'PATCH') Object.assign(data, route.request().postDataJSON());
        return reply(data);
      }
      if (resource === 'archive' || resource === 'restore')
        project.status = resource === 'archive' ? 'archived' : 'active';
      if (method === 'PATCH') Object.assign(project, route.request().postDataJSON());
      return reply(project);
    }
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
  await expect(page.getByText('Not available', { exact: true })).toHaveCount(11);
  await expect(page.getByText('No projects in this workspace yet.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'New Test Run' })).toBeDisabled();
  await page.getByRole('button', { name: 'Dismiss', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Restore checklist' })).toBeVisible();
});

test('workspace switching refreshes scoped queries and hides old data while pending', async ({
  page,
}) => {
  const { seen } = await stub(page);
  await page.goto('/dashboard');
  await expect(page.getByText('Not available', { exact: true })).toHaveCount(11);
  await page.getByRole('button', { name: 'North Studio' }).click();
  await page.getByRole('button', { name: /South Studio/ }).click();
  await expect(page.getByRole('button', { name: 'South Studio', exact: true })).toBeVisible();
  await expect(page.getByText('Not available', { exact: true })).toHaveCount(11);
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

test('converts a website draft and manages its project without visiting the website', async ({
  page,
}) => {
  await stub(page, { draft: true });
  const targetRequests: string[] = [];
  page.on('request', (request) => {
    if (request.url().startsWith('https://example.com/')) targetRequests.push(request.url());
  });
  await page.goto('/dashboard/projects');
  await expect(page.getByText('No projects match these filters.')).toBeVisible();
  await page.getByRole('link', { name: 'Continue setup' }).click();
  await expect(page.getByLabel('Project name')).toHaveValue('Release Portal');
  await page.getByLabel('Website URL').fill('ftp://example.com');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.getByText('Use an HTTP or HTTPS URL')).toBeVisible();
  await page.getByLabel('Website URL').fill('https://example.com/');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.getByLabel('Base URL')).toHaveValue('https://example.com/');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByRole('checkbox', { name: /I own this website/ }).check();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByRole('button', { name: 'Create project', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Release Portal', exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Verify website' }).click();
  await expect(page.getByRole('heading', { name: 'Website verification' })).toBeVisible();
  await page.goBack();
  await page.getByRole('link', { name: 'Environments', exact: true }).click();
  await page.getByRole('button', { name: 'Add environment' }).click();
  await page.getByLabel('Environment name').fill('Preview');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByRole('heading', { name: 'Preview', exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Edit project' }).click();
  await page.getByLabel('Project name').fill('Updated Portal');
  await page.getByRole('button', { name: 'Save changes' }).first().click();
  await expect(page.getByRole('heading', { name: 'Updated Portal' })).toBeVisible();
  const scope = page
    .locator('form')
    .filter({ has: page.getByRole('heading', { name: 'Testing scope', exact: true }) });
  await scope
    .getByLabel('Proposed allowed origins')
    .fill('https://example.com, https://example.org');
  await scope.getByRole('button', { name: 'Save changes' }).click();
  await expect(scope.getByText('Changes saved.')).toBeVisible();
  await page
    .getByRole('button', { name: /^archive project$/i })
    .first()
    .click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /^archive project$/i })
    .click();
  await expect(page.getByRole('button', { name: /^restore project$/i }).first()).toBeVisible();
  await page
    .getByRole('button', { name: /^restore project$/i })
    .first()
    .click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /^restore project$/i })
    .click();
  await expect(page.getByRole('link', { name: 'Edit project', exact: true })).toBeVisible();
  await page.goto('/dashboard/projects');
  await expect(page.getByRole('heading', { name: 'Updated Portal', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'List view' }).click();
  await expect(page.getByRole('table')).toContainText('Updated Portal');
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.getByText('Page 2')).toBeVisible();
  await page.getByLabel('Search projects').fill('no match');
  await page.getByLabel('Sort by').selectOption('name_desc');
  await page.getByRole('button', { name: 'Apply filters' }).click();
  await expect(page).toHaveURL(/q=no\+match.*sort=name_desc/);
  await expect(page.getByText('No projects match these filters.')).toBeVisible();
  expect(targetRequests).toEqual([]);
});

test('project directory hides create controls from a read-only workspace member', async ({
  page,
}) => {
  await stub(page, { viewer: true, draft: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/dashboard/projects');
  await expect(page.getByRole('heading', { name: 'Projects', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Create project', exact: true })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Continue setup' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Open navigation' })).toBeVisible();
});

test('manages verification challenges, proof instructions, attempts and revocation', async ({
  page,
  context,
}) => {
  await stub(page);
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(
    '/dashboard/projects/eeeeeeee-eeee-4eee-aeee-eeeeeeeeeeee/environments/primary/verification'
  );
  await expect(page.getByRole('heading', { name: 'Website verification' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Generate challenge' })).toBeDisabled();
  await page.getByRole('checkbox', { name: /I control this environment/ }).check();
  await page.getByRole('button', { name: 'Declare authorization' }).click();
  await page.getByRole('button', { name: 'Generate challenge' }).click();
  await page.getByRole('button', { name: 'Copy TXT value' }).click();
  await expect(page.getByText('Copied', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    'bugpilot-verification=dns-proof'
  );
  await page.getByLabel('Verification method').selectOption('meta');
  await page.getByRole('button', { name: 'Replace challenge' }).click();
  await expect(page.getByText(/<meta name=/)).toBeVisible();
  await page.getByLabel('Verification method').selectOption('file');
  await page.getByRole('button', { name: 'Replace challenge' }).click();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download verification file' }).click();
  expect((await download).suggestedFilename()).toBe('bugpilot-verification.txt');
  await page.getByRole('button', { name: 'Verify now' }).click();
  await expect(
    page.getByRole('alert').filter({ hasText: 'The proof did not match.' })
  ).toBeVisible();
  await page.getByRole('button', { name: 'Verify now' }).click();
  await expect(
    page.getByText('Authorization, verification, and scope requirements are met.')
  ).toBeVisible();
  await page.getByRole('button', { name: 'Revoke verification' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Confirm revocation' }).click();
  await expect(page.getByText('revoked', { exact: true })).toBeVisible();
  await expect(page.getByText(/HTML verification file · verified/)).toBeVisible();
});

test('read-only members can see verification history without management controls', async ({
  page,
}) => {
  await stub(page, { viewer: true });
  await page.goto(
    '/dashboard/projects/eeeeeeee-eeee-4eee-aeee-eeeeeeeeeeee/environments/primary/verification'
  );
  await expect(page.getByRole('heading', { name: 'Verification history' })).toBeVisible();
  await expect(page.getByText('No verification attempts yet.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Generate challenge' })).toHaveCount(0);
});
