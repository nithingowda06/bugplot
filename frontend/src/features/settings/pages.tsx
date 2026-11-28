'use client';

import { useState, type FormEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { ErrorMessage, Loading, fieldClass, panelClass } from '@/features/dashboard/ui';
import {
  useSavePreferences,
  useUiPreferences,
  useWorkspace,
  type Preferences,
} from '@/features/workspaces/context';
import { useAuth } from '@/hooks/use-auth';
import { createClient } from '@/lib/supabase/client';
import { userService } from '@/services/user.service';
import { onboardingService } from '@/services/onboarding.service';

const tabs = ['profile', 'preferences', 'security', 'notifications'] as const;

export function SettingsFrame({
  current,
  children,
}: {
  current?: (typeof tabs)[number];
  children?: ReactNode;
}) {
  return (
    <section className="max-w-3xl space-y-4">
      <h1 className="text-2xl font-semibold">Account settings</h1>
      <nav aria-label="Account settings" className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <Button key={tab} variant={current === tab ? 'default' : 'outline'} asChild>
            <Link
              aria-current={current === tab ? 'page' : undefined}
              className="capitalize"
              href={`/dashboard/settings/${tab}`}
            >
              {tab}
            </Link>
          </Button>
        ))}
      </nav>
      {children}
    </section>
  );
}

export function SettingsIndex() {
  return (
    <SettingsFrame>
      <p className="text-sm text-muted-foreground">
        Manage your profile, dashboard preferences, account security, and notifications.
      </p>
    </SettingsFrame>
  );
}

function formValues(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  return new FormData(event.currentTarget);
}

function SaveStatus({
  pending,
  saved,
  error,
}: {
  pending: boolean;
  saved: boolean;
  error: unknown;
}) {
  return (
    <>
      <ErrorMessage error={error} />
      {saved && (
        <p role="status" className="text-sm text-primary">
          Changes saved.
        </p>
      )}
      <Button type="submit" disabled={pending}>
        {pending ? 'Saving…' : 'Save changes'}
      </Button>
    </>
  );
}

export function ProfileSettings() {
  const { profile, refreshProfile } = useAuth();
  const cache = useQueryClient();
  const save = useMutation({
    mutationFn: userService.updateProfile,
    onSuccess: async () => {
      await refreshProfile();
      await cache.invalidateQueries({ queryKey: ['workspace'] });
    },
  });
  return (
    <SettingsFrame current="profile">
      <form
        className={`${panelClass} space-y-4`}
        onSubmit={(event) => {
          const form = formValues(event);
          save.mutate(
            Object.fromEntries(
              Array.from(form.entries()).map(([name, value]) => [
                name,
                String(value).trim() || null,
              ])
            )
          );
        }}
      >
        <h2 className="font-semibold">Your profile</h2>
        <label className="block text-sm">
          Full name
          <input
            name="full_name"
            className={fieldClass}
            maxLength={255}
            defaultValue={profile?.full_name ?? ''}
          />
        </label>
        <label className="block text-sm">
          Avatar URL
          <input
            name="avatar_url"
            className={fieldClass}
            type="url"
            maxLength={2048}
            defaultValue={profile?.avatar_url ?? ''}
          />
        </label>
        <label className="block text-sm">
          Professional role
          <input
            name="professional_role"
            className={fieldClass}
            maxLength={100}
            defaultValue={profile?.professional_role ?? ''}
          />
        </label>
        <label className="block text-sm">
          Experience level
          <input
            name="experience_level"
            className={fieldClass}
            maxLength={50}
            defaultValue={profile?.experience_level ?? ''}
          />
        </label>
        <SaveStatus pending={save.isPending} saved={save.isSuccess} error={save.error} />
      </form>
    </SettingsFrame>
  );
}

export function PreferencesSettings() {
  const prefs = useUiPreferences();
  const save = useSavePreferences();
  const { workspaces } = useWorkspace();
  const cache = useQueryClient();
  const testing = useQuery({
    queryKey: ['testing-preferences'],
    queryFn: onboardingService.getPreferences,
  });
  const saveTesting = useMutation({
    mutationFn: onboardingService.updatePreferences,
    onSuccess: () => cache.invalidateQueries({ queryKey: ['testing-preferences'] }),
  });
  return (
    <SettingsFrame current="preferences">
      <ErrorMessage error={prefs.error ?? testing.error} />
      {(prefs.isPending || testing.isPending) && <Loading />}
      {prefs.data && (
        <form
          className={`${panelClass} space-y-4`}
          onSubmit={(event) => {
            const form = formValues(event);
            save.mutate({
              theme: form.get('theme') as Preferences['theme'],
              timezone: String(form.get('timezone')),
              default_workspace_id: String(form.get('default_workspace_id')) || null,
              sidebar_collapsed: form.get('sidebar_collapsed') === 'on',
              getting_started_dismissed: form.get('getting_started_dismissed') === 'on',
            });
          }}
        >
          <h2 className="font-semibold">Dashboard preferences</h2>
          <label className="block text-sm">
            Theme
            <select name="theme" className={fieldClass} defaultValue={prefs.data.theme}>
              <option value="system">System</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </label>
          <label className="block text-sm">
            Timezone
            <input
              required
              name="timezone"
              maxLength={64}
              className={fieldClass}
              defaultValue={prefs.data.timezone}
            />
          </label>
          <label className="block text-sm">
            Default workspace
            <select
              name="default_workspace_id"
              className={fieldClass}
              defaultValue={prefs.data.default_workspace_id ?? ''}
            >
              <option value="">No default</option>
              {workspaces.map((workspace) => (
                <option key={workspace.id} value={workspace.id}>
                  {workspace.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="sidebar_collapsed"
              defaultChecked={prefs.data.sidebar_collapsed}
            />
            Collapse desktop sidebar
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="getting_started_dismissed"
              defaultChecked={prefs.data.getting_started_dismissed}
            />
            Hide getting started checklist
          </label>
          <SaveStatus pending={save.isPending} saved={save.isSuccess} error={save.error} />
        </form>
      )}
      {testing.data && (
        <form
          className={`${panelClass} space-y-4`}
          onSubmit={(event) => {
            const form = formValues(event);
            const entries = (key: string) =>
              String(form.get(key) ?? '')
                .split(',')
                .map((item) => item.trim())
                .filter(Boolean);
            saveTesting.mutate({
              test_types: entries('test_types'),
              browsers: entries('browsers'),
              viewports: entries('viewports'),
            });
          }}
        >
          <h2 className="font-semibold">Personal testing defaults</h2>
          <p className="text-sm text-muted-foreground">Separate multiple values with commas.</p>
          {(['test_types', 'browsers', 'viewports'] as const).map((key) => (
            <label key={key} className="block text-sm capitalize">
              {key.replace('_', ' ')}
              <input
                name={key}
                className={fieldClass}
                maxLength={1000}
                defaultValue={testing.data[key]?.join(', ')}
              />
            </label>
          ))}
          <SaveStatus
            pending={saveTesting.isPending}
            saved={saveTesting.isSuccess}
            error={saveTesting.error}
          />
        </form>
      )}
    </SettingsFrame>
  );
}

export function NotificationSettings() {
  const prefs = useUiPreferences();
  const save = useSavePreferences();
  return (
    <SettingsFrame current="notifications">
      <ErrorMessage error={prefs.error} />
      {prefs.isPending && <Loading />}
      {prefs.data && (
        <form
          className={`${panelClass} space-y-4`}
          onSubmit={(event) => {
            const form = formValues(event);
            save.mutate({
              notification_preferences: {
                workspace_updates: form.get('workspace_updates') === 'on',
                onboarding_updates: form.get('onboarding_updates') === 'on',
              },
            });
          }}
        >
          <h2 className="font-semibold">In-app notifications</h2>
          <label className="flex items-center gap-2 text-sm">
            <input
              name="workspace_updates"
              type="checkbox"
              defaultChecked={prefs.data.notification_preferences.workspace_updates}
            />
            Workspace creation and settings changes
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              name="onboarding_updates"
              type="checkbox"
              defaultChecked={prefs.data.notification_preferences.onboarding_updates}
            />
            Onboarding completion
          </label>
          <SaveStatus pending={save.isPending} saved={save.isSuccess} error={save.error} />
        </form>
      )}
    </SettingsFrame>
  );
}

export function SecuritySettings() {
  const { user, signOut } = useAuth();
  const [sent, setSent] = useState(false);
  const password = useMutation({
    mutationFn: async ({ current, next }: { current: string; next: string }) => {
      if (!user?.email) throw new Error('An account email is required.');
      const { data, error } = await createClient().auth.signInWithPassword({
        email: user.email,
        password: current,
      });
      if (error || data.user?.id !== user.id)
        throw new Error('Current password could not be verified. Use password recovery if needed.');
      const result = await createClient().auth.updateUser({ password: next });
      if (result.error) throw result.error;
    },
  });
  const sessions = useMutation({
    mutationFn: async () => {
      const { error } = await createClient().auth.signOut({ scope: 'others' });
      if (error) throw error;
    },
  });
  return (
    <SettingsFrame current="security">
      <div className={`${panelClass} space-y-2`}>
        <h2 className="font-semibold">Account email</h2>
        <p>{user?.email}</p>
        <p className="text-sm text-muted-foreground">
          {user?.email_confirmed_at ? 'Verified' : 'Verification pending'}
        </p>
      </div>
      <form
        className={`${panelClass} space-y-4`}
        onSubmit={(event) => {
          const form = formValues(event);
          const target = event.currentTarget;
          setSent(false);
          password.mutate(
            { current: String(form.get('current')), next: String(form.get('next')) },
            {
              onSuccess: () => {
                target.reset();
                setSent(true);
              },
            }
          );
        }}
      >
        <h2 className="font-semibold">Change password</h2>
        <label className="block text-sm">
          Current password
          <input
            required
            name="current"
            type="password"
            autoComplete="current-password"
            className={fieldClass}
          />
        </label>
        <label className="block text-sm">
          New password
          <input
            required
            name="next"
            minLength={8}
            type="password"
            autoComplete="new-password"
            className={fieldClass}
          />
        </label>
        <Link href="/forgot-password" className="block text-sm text-primary hover:underline">
          Recover your password
        </Link>
        <SaveStatus pending={password.isPending} saved={sent} error={password.error} />
      </form>
      <div className={`${panelClass} space-y-3`}>
        <h2 className="font-semibold">Sessions</h2>
        <ErrorMessage error={sessions.error} />
        {sessions.isSuccess && (
          <p role="status" className="text-sm text-primary">
            Other sessions signed out.
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" disabled={sessions.isPending} onClick={() => sessions.mutate()}>
            Sign out other sessions
          </Button>
          <Button variant="outline" onClick={() => void signOut()}>
            Sign out
          </Button>
        </div>
      </div>
    </SettingsFrame>
  );
}
