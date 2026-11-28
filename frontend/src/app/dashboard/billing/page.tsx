import { Metadata } from 'next';
import { BillingPage } from '@/components/dashboard/billing';

export const metadata: Metadata = {
  title: 'Billing',
  description: 'Manage your subscription, payment methods, and invoices',
};

export default function BillingPageWrapper() {
  return <BillingPage />;
}