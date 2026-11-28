import { Suspense } from 'react';
import { ProjectsDirectory } from '@/features/projects/list';

export default function Page() {
  return <Suspense fallback={<p role="status">Loading projects…</p>}><ProjectsDirectory /></Suspense>;
}
