'use client';

import { useRef, useState, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Empty, ErrorMessage, Loading, fieldClass, panelClass } from '@/features/dashboard/ui';
import { useWorkspace } from '@/features/workspaces/context';
import {
  directory,
  projectPath,
  useDraft,
  useProjectMutation,
  type Draft,
  type Project,
} from './data';
import {
  ConfigurationFields,
  EnvironmentFields,
  configurationValues,
  environmentValues,
} from './forms';

const websiteSchema = z.object({
  name: z.string().trim().min(2).max(120),
  website_url: z
    .string()
    .trim()
    .url()
    .max(2048)
    .refine((value) => /^https?:\/\//i.test(value), 'Use an HTTP or HTTPS URL'),
  description: z.string().max(2000),
  application_type: z.enum([
    'saas',
    'ecommerce',
    'business',
    'portfolio',
    'web',
    'admin',
    'api',
    'education',
    'other',
  ]),
  tags: z
    .string()
    .max(840)
    .refine((value) => {
      const tags = value
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean);
      return (
        tags.length <= 20 &&
        tags.every((tag) =>
          new RegExp(String.raw`^[\p{L}\p{N}][\p{L}\p{N} _-]{0,39}$`, 'u').test(tag)
        )
      );
    }, 'Use up to 20 tags with letters, numbers, spaces, hyphens or underscores'),
});
const steps = [
  'Website information',
  'Initial environment',
  'Testing preferences',
  'Authorization declaration',
  'Review and create',
];

function Wizard({
  draft,
  workspaceId,
  workspaceName,
}: {
  draft?: Draft;
  workspaceId: string;
  workspaceName: string;
}) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [website, setWebsite] = useState<z.infer<typeof websiteSchema>>();
  const [environment, setEnvironment] = useState<ReturnType<typeof environmentValues>>();
  const [preferences, setPreferences] = useState<Record<string, unknown>>();
  const [confirmed, setConfirmed] = useState(false);
  const key = useRef<string>();
  const submitLock = useRef(false);
  const mutation = useProjectMutation<Project>();
  const values = useForm<z.infer<typeof websiteSchema>>({
    resolver: zodResolver(websiteSchema),
    defaultValues: {
      name: draft?.name ?? '',
      website_url: draft?.url ?? '',
      description: draft?.description ?? '',
      application_type: 'other',
      tags: '',
    },
  });

  async function create() {
    if (!confirmed || !website || !environment || submitLock.current) return;
    submitLock.current = true;
    const input = {
      ...website,
      tags: website.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
      environment,
      testing_preferences: preferences,
      authorization_confirmed: true,
      creation_key: (key.current ??= crypto.randomUUID()),
    };
    try {
      const project = await mutation.mutateAsync({
        path: draft ? '/onboarding/website-draft/convert' : directory(workspaceId),
        data: draft ? { ...input, workspace_id: workspaceId } : input,
      });
      router.replace(projectPath(project.id));
    } catch {
      /* The review displays the error. */
    } finally {
      submitLock.current = false;
    }
  }

  function next(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (step === 1) setEnvironment(environmentValues(form));
    if (step === 2) setPreferences(configurationValues(form, 'testing'));
    if (step === 3) setConfirmed(form.has('authorization'));
    setStep(step + 1);
  }

  return (
    <section className="mx-auto max-w-3xl space-y-4">
      <Link href="/dashboard/projects" className="text-sm text-primary">
        Back to projects
      </Link>
      <h1 className="text-2xl font-semibold">
        {draft ? 'Continue project setup' : 'Create project'}
      </h1>
      <p className="text-sm text-muted-foreground">
        {workspaceName} · Step {step + 1} of 5
      </p>
      <progress
        className="w-full accent-primary"
        value={step + 1}
        max={5}
        aria-label="Project setup progress"
      />
      <div className={`${panelClass} space-y-4`}>
        <h2 className="text-xl font-semibold">{steps[step]}</h2>
        {step === 0 && (
          <form
            className="space-y-3"
            onSubmit={values.handleSubmit((data) => {
              setWebsite(data);
              setStep(1);
            })}
          >
            {(
              [
                ['name', 'Project name'],
                ['website_url', 'Website URL'],
                ['description', 'Description'],
                ['tags', 'Tags (comma-separated)'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="block text-sm">
                {label}
                <input className={fieldClass} {...values.register(key)} />
                {values.formState.errors[key] && (
                  <span role="alert" className="text-destructive">
                    {values.formState.errors[key]?.message}
                  </span>
                )}
              </label>
            ))}
            <label className="block text-sm">
              Application type
              <select className={fieldClass} {...values.register('application_type')}>
                {Object.entries({
                  saas: 'SaaS application',
                  ecommerce: 'E-commerce',
                  business: 'Business website',
                  portfolio: 'Portfolio',
                  web: 'Web application',
                  admin: 'Admin dashboard',
                  api: 'API service',
                  education: 'Educational platform',
                  other: 'Other',
                }).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <Button type="submit">Continue</Button>
          </form>
        )}
        {step > 0 && step < 4 && (
          <form key={step} className="space-y-4" onSubmit={next}>
            {step === 1 && (
              <>
                <EnvironmentFields environment={environment} defaultUrl={website?.website_url} />
                <p className="text-sm text-muted-foreground">
                  Your initial environment will be the default. Each environment requires separate
                  verification.
                </p>
              </>
            )}
            {step === 2 && <ConfigurationFields kind="testing" values={preferences} />}
            {step === 3 && (
              <>
                <p>
                  Verification is required before automated testing. Testing must stay within the
                  approved scope. Destructive actions are disabled by default.
                </p>
                <label className="flex items-start gap-2 text-sm">
                  <input type="checkbox" name="authorization" required defaultChecked={confirmed} />
                  I own this website or have permission to test it. This declaration does not verify
                  ownership.
                </label>
              </>
            )}
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => setStep(step - 1)}>
                Back
              </Button>
              <Button type="submit">Continue</Button>
            </div>
          </form>
        )}
        {step === 4 && (
          <>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="font-medium">Website</dt>
                <dd className="break-all">
                  {website?.name} · {website?.website_url}
                </dd>
                <dd>{website?.description}</dd>
              </div>
              <div>
                <dt className="font-medium">Environment</dt>
                <dd className="break-all">
                  {environment?.name} · {environment?.base_url}
                </dd>
              </div>
              <div>
                <dt className="font-medium">Workspace</dt>
                <dd>{workspaceName}</dd>
              </div>
              <div>
                <dt className="font-medium">Authorization</dt>
                <dd>Declared · Verification required</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="font-medium">Testing preferences</dt>
                {Object.entries(preferences ?? {}).map(([key, value]) => (
                  <dd key={key} className="capitalize">
                    {key.replaceAll('_', ' ')} ·{' '}
                    {Array.isArray(value) ? value.join(', ') || 'None' : String(value)}
                  </dd>
                ))}
              </div>
            </dl>
            <ErrorMessage error={mutation.error} />
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep(3)} disabled={mutation.isPending}>
                Back
              </Button>
              <Button onClick={() => void create()} disabled={mutation.isPending}>
                Create project
              </Button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export function ProjectCreation() {
  const params = useSearchParams();
  const state = useWorkspace();
  const draft = useDraft();
  const converting = params.get('draft') === '1';
  if (state.loading || (converting && draft.isPending)) return <Loading />;
  if (state.error || (converting && draft.error))
    return <ErrorMessage error={state.error ?? draft.error} />;
  if (!state.activeWorkspace || !state.permissions.includes('project:write'))
    return <Empty>Select a workspace where you can create projects.</Empty>;
  if (converting && !draft.data?.draft)
    return <Empty>This website draft is no longer available.</Empty>;
  return (
    <Wizard
      key={`${state.activeWorkspace.id}:${converting}`}
      workspaceId={state.activeWorkspace.id}
      workspaceName={state.activeWorkspace.name}
      draft={converting ? (draft.data?.draft ?? undefined) : undefined}
    />
  );
}
