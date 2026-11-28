import { WorkspaceDetail } from '@/features/workspaces/pages';

export default function Page({ params }: { params: { workspaceId: string } }) {
  return <WorkspaceDetail id={params.workspaceId} />;
}
