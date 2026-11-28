import { Metadata } from 'next';
import { DashboardOverview } from '@/components/dashboard/overview';

export const metadata: Metadata = {
  title: 'Dashboard',
  description: 'Overview of your testing activity and quality metrics',
};

export default function DashboardPage() {
  return (
    <DashboardOverview />
  );
}