import { Metadata } from 'next';
import { SchedulesPage } from '@/components/dashboard/schedules';

export const metadata: Metadata = {
  title: 'Schedules',
  description: 'Automate test runs on a recurring basis',
};

export default function SchedulesPageWrapper() {
  return <SchedulesPage />;
}