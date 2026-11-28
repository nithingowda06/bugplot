import { Metadata } from 'next';
import { PlaceholderPage } from '@/components/ui/placeholder-page';
import { Shield, Lock, Database, Eye, Globe, FileText } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'BugPilot AI Privacy Policy - How we collect, use, and protect your data.',
  robots: 'noindex, follow',
};

export default function PrivacyPage() {
  return (
    <div className="pt-16 min-h-screen">
      <div className="container-narrow py-12 max-w-4xl">
        <PlaceholderPage
          title="Privacy Policy"
          description="This page is under development. Our privacy policy will detail how we collect, use, and protect your data in compliance with GDPR, CCPA, and other regulations."
          icon={
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 mb-4">
              <Shield className="h-10 w-10 text-primary" />
            </div>
          }
          features={[
            { name: 'Data Collection', description: 'What data we collect and why', comingSoon: true },
            { name: 'Data Usage', description: 'How we use your data to improve testing', comingSoon: true },
            { name: 'Data Sharing', description: 'Third parties we share data with', comingSoon: true },
            { name: 'Data Retention', description: 'How long we keep your data', comingSoon: true },
            { name: 'Your Rights', description: 'GDPR, CCPA, and other privacy rights', comingSoon: true },
            { name: 'Security Measures', description: 'Encryption, access controls, audits', comingSoon: true },
            { name: 'Cookies & Tracking', description: 'Analytics and functional cookies', comingSoon: true },
            { name: 'International Transfers', description: 'Cross-border data handling', comingSoon: true },
            { name: 'Children\'s Privacy', description: 'COPPA compliance', comingSoon: true },
            { name: 'Policy Changes', description: 'How we notify you of updates', comingSoon: true },
            { name: 'Contact Us', description: 'Privacy questions and requests', comingSoon: true },
          ]}
          backHref="/"
        />
      </div>
    </div>
  );
}