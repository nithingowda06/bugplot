import { Suspense } from 'react';
import { ProjectCreation } from '@/features/projects/wizard';

export default function Page() {
  return <Suspense fallback={<p role="status">Loading projects…</p>}><ProjectCreation /></Suspense>;
}
