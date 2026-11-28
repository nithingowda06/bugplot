import { Metadata } from 'next';
import { Features } from '@/components/landing/features';
import { TargetAudience } from '@/components/landing/audience';
import { FAQ } from '@/components/landing/faq';
import { CTA } from '@/components/landing/cta';

export const metadata: Metadata = {
  title: 'Features',
  description: 'Comprehensive AI-powered testing capabilities for modern development teams.',
};

export default function FeaturesPage() {
  return (
    <>
      <section className="pt-32 pb-16 bg-gradient-to-b from-muted/50 to-transparent">
        <div className="container-narrow text-center max-w-3xl mx-auto">
          <h1 className="text-display-md font-bold tracking-tight text-foreground mb-4">All Features</h1>
          <p className="text-body-lg text-muted-foreground">
            Comprehensive testing capabilities powered by AI, designed for modern development workflows.
          </p>
        </div>
      </section>
      <Features />
      <TargetAudience />
      <FAQ />
      <CTA />
    </>
  );
}