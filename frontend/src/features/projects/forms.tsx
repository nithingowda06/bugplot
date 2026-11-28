'use client';

import type { FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { ErrorMessage, fieldClass, panelClass } from '@/features/dashboard/ui';
import { environmentTypes, applications, type Environment, type Project } from './data';

export const split = (value: FormDataEntryValue | null) =>
  String(value ?? '')
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);

export function Fields({ project }: { project?: Partial<Project> }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="text-sm">
        Project name
        <input
          name="name"
          required
          minLength={2}
          maxLength={120}
          className={fieldClass}
          defaultValue={project?.name}
        />
      </label>
      <label className="text-sm">
        Application type
        <select
          name="application_type"
          className={fieldClass}
          defaultValue={project?.application_type ?? 'other'}
        >
          {Object.entries(applications).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className="text-sm sm:col-span-2">
        Description
        <textarea
          name="description"
          maxLength={2000}
          className={fieldClass}
          defaultValue={project?.description ?? ''}
        />
      </label>
      <label className="text-sm sm:col-span-2">
        Tags (comma-separated)
        <input
          name="tags"
          maxLength={840}
          className={fieldClass}
          defaultValue={project?.tags?.join(', ')}
        />
      </label>
    </div>
  );
}

export function EnvironmentFields({
  environment,
  defaultUrl,
}: {
  environment?: Partial<Environment>;
  defaultUrl?: string;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="text-sm">
        Environment name
        <input
          name="name"
          required
          minLength={2}
          maxLength={120}
          className={fieldClass}
          defaultValue={environment?.name ?? 'Production'}
        />
      </label>
      <label className="text-sm">
        Environment type
        <select
          name="environment_type"
          className={fieldClass}
          defaultValue={environment?.environment_type ?? 'production'}
        >
          {environmentTypes.map((value) => (
            <option key={value}>{value}</option>
          ))}
        </select>
      </label>
      <label className="text-sm sm:col-span-2">
        Base URL
        <input
          type="url"
          name="base_url"
          required
          maxLength={2048}
          className={fieldClass}
          defaultValue={environment?.base_url ?? defaultUrl}
        />
      </label>
      <label className="text-sm sm:col-span-2">
        Environment description
        <textarea
          name="description"
          maxLength={2000}
          className={fieldClass}
          defaultValue={environment?.description ?? ''}
        />
      </label>
    </div>
  );
}

export function environmentValues(form: FormData) {
  return {
    name: String(form.get('name')),
    environment_type: String(form.get('environment_type')),
    base_url: String(form.get('base_url')),
    description: String(form.get('description') || '') || null,
  };
}

type Config = Record<string, unknown>;
type Flag = [string, string, boolean];
type NumberField = [string, string, number, number, number];
type Choice = [string, string, string[], string[]];
const choices: Choice[] = [
  [
    'test_types',
    'Test categories',
    [
      'functional',
      'authentication',
      'ui',
      'responsive',
      'accessibility',
      'performance',
      'api',
      'security_configuration',
      'regression',
    ],
    ['functional'],
  ],
  ['browsers', 'Browsers', ['chromium', 'firefox', 'webkit'], ['chromium']],
  ['devices', 'Devices', ['desktop', 'tablet', 'mobile'], ['desktop']],
];
const limits: NumberField[] = [
  ['max_pages', 'Maximum pages', 1, 100, 25],
  ['max_duration_seconds', 'Duration (seconds)', 30, 1800, 300],
];
const testingNumbers: NumberField[] = [
  ...limits,
  ['navigation_timeout_seconds', 'Navigation timeout (seconds)', 1, 90, 30],
  ['max_concurrency', 'Concurrency', 1, 4, 1],
];
const scopeNumbers: NumberField[] = [
  ...limits,
  ['max_navigation_depth', 'Navigation depth', 0, 8, 3],
  ['requests_per_minute', 'Requests per minute', 1, 120, 20],
];
const captures: Flag[] = [
  ['capture_screenshots', 'Capture screenshots', true],
  ['capture_network_logs', 'Capture network logs', false],
];
const testingFlags: Flag[] = [
  ...captures,
  ['capture_console_logs', 'Capture console logs', false],
  ['record_video', 'Record video', false],
];
const notificationFlags: Flag[] = [
  ['activity', 'Project activity notifications', true],
  ['test_completion', 'Future test completion', false],
  ['critical_bug', 'Future critical bug alerts', false],
  ['regression', 'Future regression alerts', false],
];
const scopeLists = [
  ['allowed_origins', 'Proposed allowed origins'],
  ['included_paths', 'Included path prefixes'],
  ['excluded_paths', 'Excluded path prefixes'],
];
export type ConfigurationKind = 'testing' | 'scope' | 'notifications';
function configFields(kind: ConfigurationKind) {
  if (kind === 'scope')
    return {
      groups: [
        [
          'allowed_http_methods',
          'Allowed HTTP methods',
          ['GET', 'HEAD', 'OPTIONS'],
          ['GET', 'HEAD'],
        ],
      ] as Choice[],
      numbers: scopeNumbers,
      flags: captures,
    };
  if (kind === 'notifications') return { groups: [], numbers: [], flags: notificationFlags };
  return { groups: choices, numbers: testingNumbers, flags: testingFlags };
}

export function ConfigurationFields({
  kind,
  values,
}: {
  kind: ConfigurationKind;
  values?: Config;
}) {
  const { groups, numbers, flags } = configFields(kind);
  return (
    <div className="space-y-4">
      {groups.map(([key, label, options, fallback]) => (
        <fieldset className="space-y-2" key={key}>
          <legend className="text-sm font-medium">{label}</legend>
          <div className="flex flex-wrap gap-3">
            {options.map((option) => (
              <label key={option} className="flex items-center gap-1 text-sm capitalize">
                <input
                  type="checkbox"
                  name={key}
                  value={option}
                  defaultChecked={((values?.[key] as string[] | undefined) ?? fallback).includes(
                    option
                  )}
                />
                {option.replaceAll('_', ' ')}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      {kind === 'scope' &&
        scopeLists.map(([key, label]) => (
          <label key={key} className="block text-sm">
            {label}
            <textarea
              name={key}
              className={fieldClass}
              defaultValue={(values?.[key] as string[] | undefined)?.join(', ')}
            />
          </label>
        ))}
      <div className="grid gap-3 sm:grid-cols-2">
        {numbers.map(([key, label, min, max, fallback]) => (
          <label className="text-sm" key={key}>
            {label}
            <input
              type="number"
              name={key}
              min={min}
              max={max}
              required
              defaultValue={(values?.[key] as number | undefined) ?? fallback}
              className={fieldClass}
            />
          </label>
        ))}
      </div>
      {flags.map(([key, label, fallback]) => (
        <label key={key} className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name={key}
            defaultChecked={(values?.[key] as boolean | undefined) ?? fallback}
          />
          {label}
        </label>
      ))}
    </div>
  );
}

export function configurationValues(form: FormData, kind: ConfigurationKind) {
  const { groups, numbers, flags } = configFields(kind);
  return Object.fromEntries([
    ...groups.map(([key]) => [key, form.getAll(key)]),
    ...numbers.map(([key]) => [key, Number(form.get(key))]),
    ...flags.map(([key]) => [key, form.has(key)]),
    ...(kind === 'scope' ? scopeLists.map(([key]) => [key, split(form.get(key))]) : []),
  ]);
}

export function EditForm({
  title,
  error,
  pending,
  success,
  disabled,
  children,
  onSubmit,
}: {
  title: string;
  error?: unknown;
  pending: boolean;
  success?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <form className={`${panelClass} space-y-4`} onSubmit={onSubmit}>
      <h2 className="font-semibold">{title}</h2>
      <fieldset disabled={disabled || pending} className="space-y-3">
        {children}
      </fieldset>
      <ErrorMessage error={error} />
      {success && (
        <p role="status" className="text-sm text-primary">
          Changes saved.
        </p>
      )}
      {!disabled && (
        <Button type="submit" disabled={pending}>
          {pending ? 'Saving…' : 'Save changes'}
        </Button>
      )}
    </form>
  );
}
