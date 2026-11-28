'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Clipboard, Download, ShieldCheck } from 'lucide-react';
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
import { useWorkspace, type PageData } from '@/features/workspaces/context';
import {
  endpoint,
  projectPath,
  useProjectMutation,
  useProjectQuery,
  type Overview,
  type Project,
} from './data';

type Method = 'dns' | 'meta' | 'file';
const methods: Record<Method, string> = {
  dns: 'DNS TXT record',
  meta: 'HTML meta tag',
  file: 'HTML verification file',
};
const reasons: Record<string, string> = {
  workspace_inactive: 'Workspace is archived',
  project_inactive: 'Project is archived',
  environment_inactive: 'Environment is archived',
  authorization_required: 'Declare authorization for this origin',
  verification_required: 'Verify this environment',
  origin_outside_scope: 'Add this origin to the proposed testing scope',
  scope_incomplete: 'Configure included paths and methods',
  permission_required: 'Your workspace role lacks testing permission',
};
interface Challenge {
  id: string;
  status: string;
  verification_method: Method;
  expires_at: string;
  proof?: { value: string; record_name?: string; url?: string; filename?: string };
}
interface Status {
  environment_name: string;
  project_name: string;
  base_url: string;
  normalized_origin: string;
  status: string;
  authorized: boolean;
  authorized_at: string | null;
  verification_expires_at: string | null;
  authorization_terms_version: string | null;
  available_methods: Method[];
  active_challenge: Challenge | null;
  eligibility: { eligible: boolean; reasons: string[] };
}
interface Attempt {
  id: string;
  verification_method: Method;
  status: string;
  safe_error_message: string | null;
  created_at: string;
}
const environmentVerification = (id: string, environment: string) =>
  `/environments/${environment}/verification`;
export const verificationPath = (id: string, environment?: string) =>
  projectPath(id) + (environment ? environmentVerification(id, environment) : '/verification');

export function VerificationDirectory({ id }: { id: string }) {
  const query = useProjectQuery<Overview>(id, '/overview');
  if (query.isPending) return <Loading label="Loading environments" />;
  if (query.isError) return <ErrorMessage error={query.error} />;
  return (
    <section className="space-y-4">
      <Link href={projectPath(id)} className="text-sm text-primary">
        Back to project
      </Link>
      <h1 className="text-2xl font-semibold">Website verification</h1>
      <p className="text-muted-foreground">{query.data.project.name} · Select an environment</p>
      {query.data.environments.length === 0 && <Empty>No active environments.</Empty>}
      <ul className="grid gap-3 sm:grid-cols-2">
        {query.data.environments.map((env) => (
          <li key={env.id} className={`${panelClass} space-y-2`}>
            <h2 className="font-semibold">{env.name}</h2>
            <p className="break-all text-sm text-muted-foreground">{env.base_url}</p>
            <p className="text-sm capitalize">{env.verification_status}</p>
            <Button asChild variant="outline">
              <Link href={verificationPath(id, env.id)}>Open verification</Link>
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function CopyValue({ value, label }: { value: string; label: string }) {
  const [message, setMessage] = useState('');
  return (
    <div className="space-y-1">
      <p className="text-sm font-medium">{label}</p>
      <div className="flex flex-wrap items-start gap-2">
        <code className="min-w-0 flex-1 break-all rounded bg-muted p-2 text-sm">{value}</code>
        <Button
          size="sm"
          variant="outline"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(value);
              setMessage('Copied');
            } catch {
              setMessage('Copy unavailable. Select the value to copy it.');
            }
          }}
          aria-label={`Copy ${label.toLowerCase()}`}
        >
          <Clipboard className="mr-2 h-4 w-4" />
          Copy
        </Button>
      </div>
      {message && (
        <p className="text-xs text-muted-foreground" role="status">
          {message}
        </p>
      )}
    </div>
  );
}

function Instructions({ challenge }: { challenge: Challenge }) {
  const proof = challenge.proof;
  if (!proof) return null;
  return (
    <div className="space-y-3 rounded-lg border p-4">
      {challenge.verification_method === 'dns' && (
        <p className="text-sm">
          Add a TXT record at the name below. DNS propagation can take time.
        </p>
      )}
      {challenge.verification_method === 'meta' && (
        <p className="text-sm">Place the tag in the homepage’s HTML head at the exact URL shown.</p>
      )}
      {challenge.verification_method === 'file' && (
        <p className="text-sm">
          Publish this file at the exact URL shown with content type text/plain.
        </p>
      )}
      {proof.record_name && <CopyValue value={proof.record_name} label="Record name" />}
      {proof.url && <CopyValue value={proof.url} label="Verification URL" />}
      <CopyValue value={proof.value} label={proof.record_name ? 'TXT value' : 'Proof content'} />
      {proof.filename && (
        <Button
          variant="outline"
          onClick={() => {
            const url = URL.createObjectURL(new Blob([proof.value + '\n'], { type: 'text/plain' }));
            const link = document.createElement('a');
            link.href = url;
            link.download = proof.filename!;
            link.click();
            window.setTimeout(() => URL.revokeObjectURL(url), 1000);
          }}
        >
          <Download className="mr-2 h-4 w-4" />
          Download verification file
        </Button>
      )}
      <p className="text-xs text-muted-foreground">
        Challenge expires {new Date(challenge.expires_at).toLocaleString()}.
      </p>
    </div>
  );
}

function Revoke({ label, detail, path }: { label: string; detail: string; path: string }) {
  const [open, setOpen] = useState(false);
  const mutation = useProjectMutation();
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">{label}</Button>
      </DialogTrigger>
      {open && (
        <DialogContent>
          <DialogTitle>{label}?</DialogTitle>
          <DialogDescription>{detail}</DialogDescription>
          <ErrorMessage error={mutation.error} />
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate({ path }, { onSuccess: () => setOpen(false) })}
          >
            Confirm revocation
          </Button>
        </DialogContent>
      )}
    </Dialog>
  );
}

function VerificationHistory({ id, resource }: { id: string; resource: string }) {
  const [page, setPage] = useState(1);
  const query = useProjectQuery<PageData<Attempt>>(id, resource + '/history', `?page=${page}`);
  return (
    <section className={`${panelClass} space-y-3`}>
      <h2 className="font-semibold">Verification history</h2>
      {query.isPending && <Loading label="Loading history" />}
      <ErrorMessage error={query.error} />
      {query.data?.items.length === 0 && <Empty>No verification attempts yet.</Empty>}
      {!query.isError && query.data && (
        <>
          <ul className="space-y-2">
            {query.data.items.map((item) => (
              <li key={item.id} className="border-b pb-2 text-sm">
                <div className="font-medium capitalize">
                  {methods[item.verification_method]} · {item.status}
                </div>
                <div className="text-muted-foreground">
                  {new Date(item.created_at).toLocaleString()}
                </div>
                {item.safe_error_message && <p>{item.safe_error_message}</p>}
              </li>
            ))}
          </ul>
          <Pagination page={page} hasMore={query.data.has_more} setPage={setPage} />
        </>
      )}
    </section>
  );
}

export function EnvironmentVerification({
  id,
  environmentId,
}: {
  id: string;
  environmentId: string;
}) {
  const resource = environmentVerification(id, environmentId);
  const path = endpoint(id) + resource;
  const status = useProjectQuery<Status>(id, resource);
  const project = useProjectQuery<Project>(id);
  const environment = useProjectQuery<{ status: string }>(id, `/environments/${environmentId}`);
  const { workspaces } = useWorkspace();
  const generate = useProjectMutation<Challenge>();
  const verify = useProjectMutation<{ status: string; message: string | null }>();
  const declare = useProjectMutation();
  const [method, setMethod] = useState<Method>('dns');
  const [confirmed, setConfirmed] = useState(false);

  if (status.isPending || project.isPending || environment.isPending)
    return <Loading label="Loading website verification" />;
  if (status.isError || project.isError || environment.isError)
    return <ErrorMessage error={status.error ?? project.error ?? environment.error} />;
  const data = status.data;
  const canManage =
    workspaces
      .find((workspace) => workspace.id === project.data.workspace_id)
      ?.permissions.includes('verification:write') &&
    project.data.status === 'active' &&
    environment.data.status === 'active';
  const active = data.active_challenge?.status === 'pending' ? data.active_challenge : null;
  const proof = active?.id === generate.data?.id ? generate.data : undefined;
  const firstStep = !data.authorized;
  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <Link className="text-sm text-primary" href={verificationPath(id)}>
        All project environments
      </Link>
      <header className={`${panelClass} space-y-2`}>
        <h1 className="flex items-center gap-2 text-2xl font-semibold">
          <ShieldCheck className="h-6 w-6 text-primary" />
          Website verification
        </h1>
        <p className="text-sm">
          {data.project_name} · {data.environment_name}
        </p>
        <p className="break-all text-sm text-muted-foreground">{data.base_url}</p>
        <p className="break-all text-sm">Origin {data.normalized_origin}</p>
        <p className="text-sm">
          <span className="font-medium">Status</span>{' '}
          <span className="capitalize">{data.status}</span>
        </p>
        {data.verification_expires_at && (
          <p className="text-sm">
            Verification expires {new Date(data.verification_expires_at).toLocaleString()}
          </p>
        )}
        {active && (
          <p className="text-sm">
            Active challenge expires {new Date(active.expires_at).toLocaleString()}
          </p>
        )}
      </header>
      <section className={`${panelClass} space-y-3`}>
        <h2 className="font-semibold">Testing authorization</h2>
        <p className="text-sm">
          Confirm permission for this exact origin and keep future testing within approved scope.
          Ownership proof is a separate step.
        </p>
        {data.authorized ? (
          <p className="text-sm">
            Declared {data.authorized_at ? new Date(data.authorized_at).toLocaleDateString() : ''} ·{' '}
            {data.authorization_terms_version}
          </p>
        ) : (
          <p className="text-sm">Authorization required.</p>
        )}
        {canManage && firstStep && (
          <>
            <label className="flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(event) => setConfirmed(event.target.checked)}
              />
              I control this environment or have permission to authorize testing within its approved
              scope.
            </label>
            <Button
              disabled={!confirmed || declare.isPending}
              onClick={() =>
                declare.mutate({
                  path: endpoint(id) + `/environments/${environmentId}/authorization`,
                  data: { confirmed: true },
                })
              }
            >
              Declare authorization
            </Button>
            <ErrorMessage error={declare.error} />
          </>
        )}
      </section>
      <section className={`${panelClass} space-y-3`}>
        <h2 className="font-semibold">Ownership proof</h2>
        {!canManage && (
          <p className="text-sm text-muted-foreground">
            Active workspace owners and admins can manage verification.
          </p>
        )}
        {canManage && (
          <>
            <label className="block text-sm">
              Verification method
              <select
                className={fieldClass}
                value={method}
                onChange={(event) => setMethod(event.target.value as Method)}
              >
                {Object.entries(methods).map(([value, label]) => (
                  <option
                    key={value}
                    value={value}
                    disabled={!data.available_methods.includes(value as Method)}
                  >
                    {label}
                    {data.available_methods.includes(value as Method) ? '' : ' · unavailable'}
                  </option>
                ))}
              </select>
            </label>
            {!data.available_methods.includes('meta') && (
              <p className="text-sm text-muted-foreground">
                HTTP methods require deployment egress controls.
              </p>
            )}
            {active && !proof && (
              <p className="text-sm text-muted-foreground">
                Proof values are shown once. Verify the published value or replace the challenge to
                get a new value.
              </p>
            )}
            {proof && <Instructions challenge={proof} />}
            {verify.data?.message && data.status === 'failed' && (
              <p role="alert" className="text-sm text-destructive">
                {verify.data.message}
              </p>
            )}
            <ErrorMessage error={generate.error ?? verify.error} />
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                disabled={firstStep || generate.isPending || verify.isPending}
                onClick={() => generate.mutate({ path: path + '/challenges', data: { method } })}
              >
                {active
                  ? 'Replace challenge'
                  : data.status === 'verified'
                    ? 'Start reverification'
                    : 'Generate challenge'}
              </Button>
              <Button
                disabled={
                  !active ||
                  !data.available_methods.includes(active.verification_method) ||
                  verify.isPending ||
                  generate.isPending
                }
                onClick={() =>
                  active && verify.mutate({ path: `${path}/challenges/${active.id}/verify` })
                }
              >
                {verify.isPending ? 'Verifying…' : 'Verify now'}
              </Button>
              {data.status !== 'unverified' && data.status !== 'revoked' && (
                <Revoke
                  label="Revoke verification"
                  detail="The environment will lose its verified status immediately."
                  path={path + '/revoke'}
                />
              )}
              {data.authorized && (
                <Revoke
                  label="Revoke authorization"
                  detail="This also revokes any existing verification. A new declaration and challenge will be required."
                  path={endpoint(id) + `/environments/${environmentId}/authorization/revoke`}
                />
              )}
            </div>
          </>
        )}
      </section>
      <section className={`${panelClass} space-y-2`}>
        <h2 className="font-semibold">Testing eligibility</h2>
        {data.eligibility.eligible ? (
          <p className="text-sm">Authorization, verification, and scope requirements are met.</p>
        ) : (
          <ul className="list-disc pl-5 text-sm">
            {data.eligibility.reasons.map((reason) => (
              <li key={reason}>{reasons[reason] ?? reason}</li>
            ))}
          </ul>
        )}
        <Link href={projectPath(id) + '/settings'} className="text-sm text-primary">
          Review project scope
        </Link>
      </section>
      <VerificationHistory id={id} resource={resource} />
    </div>
  );
}
