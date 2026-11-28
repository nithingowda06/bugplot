import { Metadata } from 'next';
import { SettingsPage } from '@/components/dashboard/settings';

export const metadata: Metadata = {
  title: 'Settings',
  description: 'Manage your account, preferences, and notifications',
};

export default function SettingsPageWrapper() {
  return <SettingsPage />;
}