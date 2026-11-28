'use client';

import { Button } from '@/components/ui/button';

export const fieldClass =
  'w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-offset-2';
export const panelClass =
  'rounded-xl border border-border bg-card p-5 text-card-foreground shadow-sm';

export function ErrorMessage({ error }: { error: unknown }) {
  if (!error) return null;
  return (
    <p role="alert" className="text-sm text-destructive">
      {error instanceof Error ? error.message : 'Something went wrong. Try again.'}
    </p>
  );
}

export function Loading({ label = 'Loading' }: { label?: string }) {
  return (
    <div
      role="status"
      className="animate-pulse rounded-lg bg-muted p-5 text-sm text-muted-foreground"
    >
      {label}…
    </div>
  );
}

export function Pagination({
  page,
  hasMore,
  setPage,
}: {
  page: number;
  hasMore: boolean;
  setPage: (page: number) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>
        Previous
      </Button>
      <span className="text-sm text-muted-foreground">Page {page}</span>
      <Button size="sm" variant="outline" disabled={!hasMore} onClick={() => setPage(page + 1)}>
        Next
      </Button>
    </div>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-lg border border-dashed p-5 text-sm text-muted-foreground">{children}</p>
  );
}
