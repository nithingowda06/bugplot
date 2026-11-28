import { Metadata } from 'next';
import { TestRunsPage } from '@/components/dashboard/test-runs';

export const metadata: Metadata = {
  title: 'Test Runs',
  description: 'View and manage your test executions',
};

export default function TestRunsPageWrapper() {
  return <TestRunsPage />;
}