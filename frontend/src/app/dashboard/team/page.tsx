import { Metadata } from 'next';
import { TeamPage } from '@/components/dashboard/team';

export const metadata: Metadata = {
  title: 'Team',
  description: 'Manage team members and permissions',
};

export default function TeamPageWrapper() {
  return <TeamPage />;
}