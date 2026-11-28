import { Metadata } from 'next';
import { BugsPage } from '@/components/dashboard/bugs';

export const metadata: Metadata = {
  title: 'Bugs',
  description: 'Track and manage discovered issues',
};

export default function BugsPageWrapper() {
  return <BugsPage />;
}