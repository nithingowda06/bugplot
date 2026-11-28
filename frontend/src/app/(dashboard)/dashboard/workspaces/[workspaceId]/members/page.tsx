import { MembersPage } from '@/features/activity/pages';

export default function Page({ params }: { params: { workspaceId: string } }) {
  return <MembersPage id={params.workspaceId} />;
}
