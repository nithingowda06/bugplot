'use client';

import * as React from 'react';
import { motion } from 'motion/react';
import { Plus, Settings, Play, FileText, ArrowRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

const steps = [
  {
    number: '01',
    title: 'Add your website',
    description: 'Enter your URL and optionally configure authentication, test data, and environment variables. BugPilot AI will analyze your site structure and suggest test scenarios.',
    icon: Plus,
    details: [
      'Single page or full site crawl',
      'Authentication setup (OAuth, SSO, custom)',
      'Test data & environment variables',
      'Custom headers & cookies',
    ],
  },
  {
    number: '02',
    title: 'Configure your test suite',
    description: 'Choose from AI-suggested test cases or create custom scenarios. Select browsers, viewports, test depth, and scheduling preferences.',
    icon: Settings,
    details: [
      'AI-generated test cases from user stories',
      'Cross-browser: Chrome, Firefox, Safari',
      'Responsive: Mobile, tablet, desktop',
      'Quick, standard, or deep test depth',
    ],
  },
  {
    number: '03',
    title: 'Let AI execute your tests',
    description: 'Our AI agents autonomously navigate your site, interact with elements, validate assertions, and capture evidence — all without human intervention.',
    icon: Play,
    details: [
      'Autonomous exploration & interaction',
      'Visual regression detection',
      'Console error & network failure capture',
      'Screenshot & video evidence',
    ],
  },
  {
    number: '04',
    title: 'Review bugs & actionable reports',
    description: 'Get prioritized bug reports with root cause analysis, suggested fixes, and code snippets. Export to PDF, Jira, Linear, or GitHub.',
    icon: FileText,
    details: [
      'Severity classification (Critical to Low)',
      'AI root cause & fix suggestions',
      'Executive & technical report formats',
      'Integrations: Jira, Linear, GitHub, Slack',
    ],
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="section-padding bg-muted/30">
      <div className="container-narrow">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-display-md font-bold tracking-tight text-foreground mb-4"
          >
            From URL to bug report in 4 steps
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-body-lg text-muted-foreground"
          >
            No scripting, no maintenance, no flaky tests. Just results.
          </motion.p>
        </div>

        <div className="relative">
          <div className="hidden lg:block absolute left-1/2 top-0 bottom-0 w-px bg-border -translate-x-1/2" aria-hidden="true" />

          <div className="space-y-12">
            {steps.map((step, index) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, x: index % 2 === 0 ? -30 : 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ delay: index * 0.1, duration: 0.6 }}
                className={cn(
                  'relative flex gap-8',
                  index % 2 === 1 && 'flex-row-reverse lg:flex-row-reverse'
                )}
              >
                <div className={cn(
                  'relative flex-1',
                  index % 2 === 0 ? 'lg:pr-20 text-right' : 'lg:pl-20'
                )}>
                  <Card className="h-full">
                    <CardContent className="p-6 md:p-8">
                      <div className="flex items-start gap-4">
                        <div className={cn(
                          'flex-shrink-0 w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center',
                          index % 2 === 0 && 'ml-auto',
                          index % 2 === 1 && 'mr-auto'
                        )}>
                          <step.icon className="h-7 w-7 text-primary" aria-hidden="true" />
                        </div>
                        <div className={cn('flex-1', index % 2 === 0 && 'text-right')}>
                          <span className="inline-block text-xs font-mono font-bold text-primary mb-2">
                            Step {step.number}
                          </span>
                          <h3 className="text-heading-md font-bold text-foreground mb-3">
                            {step.title}
                          </h3>
                          <p className="text-body text-muted-foreground leading-relaxed">
                            {step.description}
                          </p>
                          <ul className="mt-4 space-y-2" role="list">
                            {step.details.map((detail, detailIndex) => (
                              <li key={detailIndex} className={cn(
                                'flex items-center gap-2 text-sm text-muted-foreground',
                                index % 2 === 0 && 'justify-end'
                              )}>
                                <span className={cn(
                                  'w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0',
                                  index % 2 === 0 && 'ml-auto',
                                  index % 2 === 1 && 'mr-auto'
                                )} aria-hidden="true" />
                                <span>{detail}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {index < steps.length - 1 && (
                  <motion.div
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-primary flex items-center justify-center"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: index * 0.1 + 0.3 }}
                    aria-hidden="true"
                  >
                    <ArrowRight className="h-4 w-4 text-primary-foreground" />
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}