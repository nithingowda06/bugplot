'use client';

import * as React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Zap, Globe, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { isValidUrl } from '@/lib/utils';

export function CTA() {
  const [url, setUrl] = React.useState('');
  const [urlError, setUrlError] = React.useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidUrl(url)) {
      setUrlError('Please enter a valid URL (http:// or https://)');
      return;
    }
    setUrlError('');
    window.location.href = `/signup?url=${encodeURIComponent(url)}`;
  };

  return (
    <section id="cta" className="section-padding relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-violet-500/5" aria-hidden="true" />
      <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" aria-hidden="true" />

      <div className="container-narrow relative">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto text-center rounded-2xl bg-card/50 backdrop-blur-sm border border-border/50 p-8 md:p-12 lg:p-16"
        >
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-6">
            <Zap className="h-4 w-4" aria-hidden="true" />
            Ready to ship faster with confidence?
          </div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-display-md font-bold tracking-tight text-foreground mb-6 text-balance"
          >
            Start your first AI test in <span className="text-primary">under 2 minutes</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-body-lg text-muted-foreground max-w-2xl mx-auto mb-10 text-balance"
          >
            No credit card required. 14-day free trial. Cancel anytime.
          </motion.p>

          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            onSubmit={handleSubmit}
            className="flex flex-col sm:flex-row gap-3 max-w-xl mx-auto mb-10"
          >
            <div className="flex-1">
              <Input
                type="url"
                placeholder="https://yourwebsite.com"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  if (urlError) setUrlError('');
                }}
                error={urlError || undefined}
                leftIcon={<Globe className="h-5 w-5" />}
                aria-label="Website URL to test"
                required
              />
            </div>
            <Button type="submit" size="lg" variant="premium" className="whitespace-nowrap">
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
              Start Free Trial
            </Button>
          </motion.form>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground"
          >
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" aria-hidden="true" />
              <span>No credit card required</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" aria-hidden="true" />
              <span>14-day free trial</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" aria-hidden="true" />
              <span>Cancel anytime</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-12 pt-8 border-t border-border"
          >
            <p className="text-sm text-muted-foreground mb-4">
              Trusted by developers at innovative companies
            </p>
            <div className="flex flex-wrap items-center justify-center gap-8 text-muted-foreground/40 font-mono text-xs">
              <span>Startup.io</span>
              <span>DevTools Co</span>
              <span>AgencyXYZ</span>
              <span>TechCorp</span>
              <span>InnovateLabs</span>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}