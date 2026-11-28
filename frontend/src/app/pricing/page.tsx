import { Metadata } from 'next';
import { Pricing } from '@/components/landing/pricing';
import { FAQ } from '@/components/landing/faq';
import { CTA } from '@/components/landing/cta';

export const metadata: Metadata = {
  title: 'Pricing',
  description: 'Simple, transparent pricing for teams of all sizes. All plans include a 14-day free trial.',
};

export default function PricingPage() {
  return (
    <>
      <section className="pt-32 pb-16 bg-gradient-to-b from-muted/50 to-transparent">
        <div className="container-narrow text-center max-w-3xl mx-auto">
          <h1 className="text-display-md font-bold tracking-tight text-foreground mb-4">Simple, Transparent Pricing</h1>
          <p className="text-body-lg text-muted-foreground">
            All plans include a 14-day free trial. No credit card required. Pricing is provisional and subject to change.
          </p>
        </div>
      </section>
      <Pricing />
      <FAQ />
      <CTA />
    </>
  );
}