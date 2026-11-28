import { Metadata } from 'next';
import { Hero } from '@/components/landing/hero';
import { Features } from '@/components/landing/features';
import { HowItWorks } from '@/components/landing/how-it-works';
import { InteractiveDemo } from '@/components/landing/interactive-demo';
import { Pricing } from '@/components/landing/pricing';
import { TargetAudience } from '@/components/landing/audience';
import { BugReportPreview } from '@/components/landing/bug-report-preview';
import { FAQ } from '@/components/landing/faq';
import { CTA } from '@/components/landing/cta';

export const metadata: Metadata = {
  title: 'Ship faster. Break less.',
  description: 'AI-powered autonomous website testing platform. Automatically test your websites, discover bugs, validate user journeys and generate actionable reports.',
  openGraph: {
    title: 'BugPilot AI - Ship faster. Break less.',
    description: 'AI-powered autonomous website testing platform.',
    type: 'website',
  },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <Features />
      <HowItWorks />
      <InteractiveDemo />
      <Pricing />
      <TargetAudience />
      <BugReportPreview />
      <FAQ />
      <CTA />
    </>
  );
}