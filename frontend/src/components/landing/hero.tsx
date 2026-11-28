'use client';

import * as React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle, Shield, Zap, Globe, Monitor } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { isValidUrl } from '@/lib/utils';

const demoTestResults = [
  { name: 'Homepage Load', status: 'passed', duration: '1.2s', browser: 'Chrome' },
  { name: 'Login Flow', status: 'passed', duration: '3.4s', browser: 'Firefox' },
  { name: 'Checkout Process', status: 'failed', duration: '5.1s', browser: 'Safari' },
  { name: 'Mobile Navigation', status: 'passed', duration: '2.1s', browser: 'Chrome Mobile' },
  { name: 'Accessibility Audit', status: 'warning', duration: '4.3s', browser: 'All' },
  { name: 'API Response Times', status: 'passed', duration: '0.8s', browser: 'All' },
];

const demoBugs = [
  { severity: 'critical', title: 'Checkout fails on Safari', count: 1 },
  { severity: 'high', title: 'Mobile nav overlap on iPhone SE', count: 2 },
  { severity: 'medium', title: 'Color contrast on footer links', count: 3 },
  { severity: 'low', title: 'Typo in error message', count: 1 },
];

export function Hero() {
  const [url, setUrl] = React.useState('');
  const [urlError, setUrlError] = React.useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidUrl(url)) {
      setUrlError('Please enter a valid URL (http:// or https://)');
      return;
    }
    setUrlError('');
    // In a real app, this would redirect to signup with the URL preserved
    window.location.href = `/signup?url=${encodeURIComponent(url)}`;
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent" aria-hidden="true" />
      <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-5" aria-hidden="true" />

      <div className="container-narrow relative py-20 lg:py-28">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="max-w-4xl mx-auto text-center"
        >
          <motion.span
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1, duration: 0.4 }}
            className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-6"
          >
            <Zap className="h-4 w-4" aria-hidden="true" />
            <span>New: AI-powered test generation from user stories</span>
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="text-display-xl font-bold tracking-tight text-foreground mb-6 text-balance"
          >
            Your AI QA Engineer.{' '}
            <span className="text-primary">Always on.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="text-body-lg text-muted-foreground max-w-2xl mx-auto mb-10 text-balance"
          >
            Automatically test your websites, discover bugs, validate user journeys and generate actionable reports with AI-powered browser automation.
          </motion.p>

          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            onSubmit={handleSubmit}
            className="flex flex-col sm:flex-row gap-3 max-w-xl mx-auto mb-16"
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
              Start AI Test
            </Button>
          </motion.form>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className="text-sm text-muted-foreground"
          >
            No credit card required · 14-day free trial · Cancel anytime
          </motion.p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.7 }}
          className="mt-16 relative"
        >
          <Badge variant="outline" className="mb-4 inline-flex items-center gap-1.5 text-xs">
            <Shield className="h-3 w-3" aria-hidden="true" />
            Demo Data — Not a live test
          </Badge>

          <div className="rounded-xl border bg-card/50 backdrop-blur-sm shadow-xl overflow-hidden">
            <div className="flex items-center gap-2 border-b border-border px-4 py-3 bg-muted/30">
              <div className="flex gap-1.5">
                <div className="h-3 w-3 rounded-full bg-red-500" />
                <div className="h-3 w-3 rounded-full bg-yellow-500" />
                <div className="h-3 w-3 rounded-full bg-green-500" />
              </div>
              <div className="flex-1 text-center text-sm text-muted-foreground font-mono">
                bugpilot.ai/dashboard/test-runs/tr_abc123
              </div>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="rounded-lg bg-muted p-4 text-center">
                  <p className="text-3xl font-bold text-foreground">24</p>
                  <p className="text-xs text-muted-foreground mt-1">Tests Run</p>
                </div>
                <div className="rounded-lg bg-muted p-4 text-center">
                  <p className="text-3xl font-bold text-green-600">20</p>
                  <p className="text-xs text-muted-foreground mt-1">Passed</p>
                </div>
                <div className="rounded-lg bg-muted p-4 text-center">
                  <p className="text-3xl font-bold text-red-600">3</p>
                  <p className="text-xs text-muted-foreground mt-1">Failed</p>
                </div>
                <div className="rounded-lg bg-muted p-4 text-center">
                  <p className="text-3xl font-bold text-yellow-600">1</p>
                  <p className="text-xs text-muted-foreground mt-1">Warnings</p>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                  <Monitor className="h-4 w-4" aria-hidden="true" />
                  Test Execution Results
                </h4>
                <Card>
                  <CardContent className="p-0">
                    <div className="divide-y divide-border">
                      {demoTestResults.map((test, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={cn(
                                'h-2.5 w-2.5 rounded-full',
                                test.status === 'passed' && 'bg-green-500',
                                test.status === 'failed' && 'bg-red-500',
                                test.status === 'warning' && 'bg-yellow-500'
                              )}
                              aria-hidden="true"
                            />
                            <div>
                              <p className="text-sm font-medium text-foreground">{test.name}</p>
                              <p className="text-xs text-muted-foreground">{test.browser}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4 text-sm">
                            <span className="text-muted-foreground">{test.duration}</span>
                            <Badge
                              variant={
                                test.status === 'passed'
                                  ? 'success'
                                  : test.status === 'failed'
                                  ? 'destructive'
                                  : 'warning'
                              }
                              size="sm"
                            >
                              {test.status}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                  <Shield className="h-4 w-4" aria-hidden="true" />
                  Bug Severity Breakdown
                </h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {demoBugs.map((bug) => (
                    <div
                      key={bug.severity}
                      className={cn(
                        'rounded-lg p-4 text-center border',
                        bug.severity === 'critical' && 'border-red-500/50 bg-red-500/5',
                        bug.severity === 'high' && 'border-orange-500/50 bg-orange-500/5',
                        bug.severity === 'medium' && 'border-yellow-500/50 bg-yellow-500/5',
                        bug.severity === 'low' && 'border-blue-500/50 bg-blue-500/5'
                      )}
                    >
                      <p className={cn('text-2xl font-bold', bug.severity === 'critical' && 'text-red-600', bug.severity === 'high' && 'text-orange-600', bug.severity === 'medium' && 'text-yellow-600', bug.severity === 'low' && 'text-blue-600')}>
                        {bug.count}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1 capitalize">{bug.severity}</p>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{bug.title}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-lg bg-muted/50 p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" aria-hidden="true" />
                    AI Recommendations (Demo)
                  </h4>
                  <Badge variant="outline" size="sm">Preview</Badge>
                </div>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Fix Safari checkout issue: Add WebKit-specific CSS flex properties</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Increase color contrast ratio on footer links to meet WCAG AA</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Add viewport meta tag for proper mobile scaling on iPhone SE</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}