import { Metadata } from 'next';
import { IntegrationsPage } from '@/components/dashboard/integrations';

export const metadata: Metadata = {
  title: 'Integrations',
  description: 'Connect BugPilot AI with your development tools',
};

export default function IntegrationsPageWrapper() {
  return <IntegrationsPage />;
}