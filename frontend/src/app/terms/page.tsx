import { Metadata } from 'next';
import { PlaceholderPage } from '@/components/ui/placeholder-page';
import { FileText, Shield, Scale, Clock, AlertCircle, CheckCircle } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'BugPilot AI Terms of Service - Terms and conditions for using our platform.',
  robots: 'noindex, follow',
};

export default function TermsPage() {
  return (
    <div className="pt-16 min-h-screen">
      <div className="container-narrow py-12 max-w-4xl">
        <PlaceholderPage
          title="Terms of Service"
          description="This page is under development. Our terms of service will cover the legal agreement between you and BugPilot AI for using our platform."
          icon={
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 mb-4">
              <FileText className="h-10 w-10 text-primary" />
            </div>
          }
          features={[
            { name: 'Acceptance of Terms', description: 'Agreement to terms by using the service', comingSoon: true },
            { name: 'Service Description', description: 'What BugPilot AI provides', comingSoon: true },
            { name: 'User Accounts', description: 'Registration, security, responsibilities', comingSoon: true },
            { name: 'Subscription & Billing', description: 'Plans, payments, refunds, cancellations', comingSoon: true },
            { name: 'Acceptable Use', description: 'Permitted and prohibited activities', comingSoon: true },
            { name: 'Intellectual Property', description: 'Ownership of content and IP rights', comingSoon: true },
            { name: 'Data & Privacy', description: 'Link to privacy policy, data handling', comingSoon: true },
            { name: 'Warranties & Disclaimers', description: 'Service provided "as is"', comingSoon: true },
            { name: 'Limitation of Liability', description: 'Legal liability limitations', comingSoon: true },
            { name: 'Indemnification', description: 'User obligations to defend claims', comingSoon: true },
            { name: 'Termination', description: 'Account closure and data handling', comingSoon: true },
            { name: 'Governing Law', description: 'Jurisdiction and dispute resolution', comingSoon: true },
            { name: 'Changes to Terms', description: 'How we notify you of updates', comingSoon: true },
            { name: 'Contact Information', description: 'Legal inquiries', comingSoon: true },
          ]}
          backHref="/"
        />
      </div>
    </div>
  );
}