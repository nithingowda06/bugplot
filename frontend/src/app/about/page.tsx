import { Metadata } from 'next';
import { PlaceholderPage } from '@/components/ui/placeholder-page';
import { Rocket, Users, Heart, Code, Globe, Shield } from 'lucide-react';

export const metadata: Metadata = {
  title: 'About Us',
  description: 'Learn about BugPilot AI, our mission to help developers ship faster with confidence.',
};

export default function AboutPage() {
  return (
    <div className="pt-16 min-h-screen">
      <div className="container-narrow py-12">
        <PlaceholderPage
          title="About BugPilot AI"
          description="We're building the future of autonomous website testing, powered by AI."
          icon={
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 mb-4">
              <Rocket className="h-10 w-10 text-primary" />
            </div>
          }
          features={[
            { name: 'AI-First Testing', description: 'Autonomous agents that explore like real users', comingSoon: false },
            { name: 'Developer Experience', description: 'Built by developers, for developers', comingSoon: false },
            { name: 'Open Source Spirit', description: 'Transparent development and community-driven', comingSoon: false },
            { name: 'Privacy by Design', description: 'Your data stays yours, always', comingSoon: false },
            { name: 'Continuous Innovation', description: 'Weekly updates and rapid feature iteration', comingSoon: false },
            { name: 'Global Team', description: 'Distributed team across multiple timezones', comingSoon: false },
          ]}
          backHref="/"
        />
      </div>
    </div>
  );
}