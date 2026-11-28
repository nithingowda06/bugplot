import { VerificationDirectory } from '@/features/projects/verification';

export default function Page({ params }: { params: { projectId: string } }) {
  return <VerificationDirectory id={params.projectId} />;
}
