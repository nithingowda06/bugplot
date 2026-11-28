import { ActivityPage } from '@/features/activity/pages';

export default function Page({ params }: { params: { workspaceId: string } }) {
  return <ActivityPage id={params.workspaceId} />;
}
