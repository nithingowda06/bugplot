import { EnvironmentVerification } from '@/features/projects/verification';

export default function Page({ params }: { params: { projectId: string; environmentId: string } }) {
  return <EnvironmentVerification id={params.projectId} environmentId={params.environmentId} />;
}
