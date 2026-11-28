import { Metadata } from 'next';
import { ReportsPage } from '@/components/dashboard/reports';

export const metadata: Metadata = {
  title: 'Reports',
  description: 'Generate, schedule, and download test reports',
};

export default function ReportsPageWrapper() {
  return <ReportsPage />;
}