import { ProjectDetail } from '@/features/projects/detail';

export default function Page({ params }: { params: { projectId: string } }) {
  return <ProjectDetail id={params.projectId} tab="environments" />;
}
