import { WorkspaceSettings } from '@/features/workspaces/pages';

export default function Page({ params }: { params: { workspaceId: string } }) {
  return <WorkspaceSettings id={params.workspaceId} />;
}
